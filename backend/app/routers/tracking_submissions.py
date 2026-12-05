from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from fastapi.responses import Response
from sqlalchemy.orm import Session
from sqlalchemy import and_
from typing import List, Optional
from datetime import datetime, timezone
from ..database import get_db
from ..models import User, StudentSubmission
from ..models_tracking import Deadline, Submission, UploadedFile
from ..schemas_tracking import SubmissionCreate, SubmissionReview, SubmissionResponse
from ..auth import get_current_user
import os
from pathlib import Path

router = APIRouter(prefix="/api/tracking/submissions", tags=["tracking_submissions"])


def submission_to_response(submission, student_name=None, deadline_title=None, exam_type=None):
    """Convertir un objet Submission ORM en SubmissionResponse sans from_orm"""
    sub_type = "E4_SITUATION" if exam_type == "E4" else ("E6_CR" if exam_type == "E6" else None)
    return SubmissionResponse(
        id=submission.id,
        student_id=submission.student_id,
        deadline_id=submission.deadline_id,
        file_url=submission.file_url,
        file_name=submission.file_name,
        submitted_at=submission.submitted_at,
        status=submission.status or 'pending',
        grade=float(submission.grade) if submission.grade else None,
        feedback=submission.feedback,
        reviewed_at=submission.reviewed_at,
        reviewed_by=submission.reviewed_by,
        submission_type=sub_type,
        exam_type=exam_type,
        student_name=student_name,
        deadline_title=deadline_title,
    )


# Dossier fallback local (dev uniquement)
UPLOAD_DIR = Path("uploads/submissions")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

@router.post("", response_model=SubmissionResponse, status_code=status.HTTP_201_CREATED)
def create_submission(
    submission_data: SubmissionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Soumettre un document (élève uniquement)"""
    if current_user.role != "student":
        raise HTTPException(status_code=403, detail="Seuls les élèves peuvent soumettre des documents")
    
    student_id = current_user.id
    
    # Vérifier que l'échéance existe
    deadline = db.query(Deadline).filter(Deadline.id == submission_data.deadline_id).first()
    if not deadline:
        raise HTTPException(status_code=404, detail="Échéance non trouvée")
    
    # Vérifier si l'élève a déjà soumis pour cette échéance
    existing = db.query(Submission).filter(
        and_(
            Submission.student_id == student_id,
            Submission.deadline_id == submission_data.deadline_id
        )
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Vous avez déjà soumis un document pour cette échéance")
    
    new_submission = Submission(
        student_id=student_id,
        deadline_id=submission_data.deadline_id,
        file_url=submission_data.file_url,
        file_name=submission_data.file_name,
        status='pending'
    )
    
    # Auto-assign teacher to student if missing
    if current_user.teacher_id is None and deadline.teacher_id:
        current_user.teacher_id = deadline.teacher_id
        db.add(current_user)
    
    db.add(new_submission)
    db.commit()
    db.refresh(new_submission)
    
    deadline = db.query(Deadline).filter(Deadline.id == submission_data.deadline_id).first()
    
    return submission_to_response(
        new_submission,
        current_user.name,
        deadline.title if deadline else None,
        deadline.exam_type if deadline else None,
    )


@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_file(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Upload un fichier en base de données et retourner l'URL"""
    if current_user.role != "student":
        raise HTTPException(status_code=403, detail="Seuls les élèves peuvent uploader des fichiers")

    file_data = await file.read()
    content_type = file.content_type or "application/octet-stream"

    uploaded = UploadedFile(
        original_name=file.filename,
        content_type=content_type,
        data=file_data,
        uploaded_by=current_user.id
    )
    db.add(uploaded)
    db.commit()
    db.refresh(uploaded)

    file_url = f"/api/files/{uploaded.id}"

    return {
        "file_url": file_url,
        "file_name": file.filename,
        "message": "Fichier uploadé avec succès"
    }


@router.get("", response_model=List[SubmissionResponse])
def list_submissions(
    deadline_id: Optional[int] = None,
    student_id: Optional[int] = None,
    status_filter: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Lister les soumissions"""
    import traceback
    try:
        return _list_submissions_impl(deadline_id, student_id, status_filter, db, current_user)
    except Exception as e:
        print(f"❌ list_submissions CRASH: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Erreur serveur: {str(e)}")


def _list_submissions_impl(deadline_id, student_id, status_filter, db, current_user):
    query = db.query(Submission)
    
    # Pour les élèves, ne voir que leurs propres soumissions
    if current_user.role == "student":
        query = query.filter(Submission.student_id == current_user.id)
    
    elif current_user.role == "teacher":
        # Restore logic with relaxed conditions
        from sqlalchemy import or_
        # Voir les soumissions de mes élèves OU pour mes échéances
        teacher_deadlines = db.query(Deadline.id).filter(Deadline.teacher_id == current_user.id).all()
        deadline_ids = [d[0] for d in teacher_deadlines]
        
        student_ids_res = db.query(User.id).filter(User.teacher_id == current_user.id).all()
        student_ids = [s[0] for s in student_ids_res]
        
        # Le prof voit tout ce qui le concerne de près ou de loin
        if deadline_ids or student_ids:
             query = query.filter(or_(
                Submission.student_id.in_(student_ids),
                Submission.deadline_id.in_(deadline_ids)
            ))
        else:
             # Si le prof n'a ni élèves ni deadlines, il ne voit rien (logique)
             # Sauf s'il veut voir des trucs orphelins ? Non restons safe.
             query = query.filter(Submission.id == -1) # return nothing
    
    # Filtres optionnels
    if deadline_id:
        query = query.filter(Submission.deadline_id == deadline_id)
    
    if student_id and current_user.role in ["teacher", "admin"]:
        query = query.filter(Submission.student_id == student_id)
    
    if status_filter:
        query = query.filter(Submission.status == status_filter)
    
    submissions = query.order_by(Submission.submitted_at.desc()).all()

    # Enrichir avec les noms
    result = []
    for submission in submissions:
        student = db.query(User).filter(User.id == submission.student_id).first()
        deadline = db.query(Deadline).filter(Deadline.id == submission.deadline_id).first()

        exam_type = deadline.exam_type if deadline else None
        sub_type = "E4_SITUATION" if exam_type == "E4" else ("E6_CR" if exam_type == "E6" else None)
        submission_response = SubmissionResponse(
            id=submission.id,
            student_id=submission.student_id,
            deadline_id=submission.deadline_id,
            file_url=submission.file_url,
            file_name=submission.file_name,
            submitted_at=submission.submitted_at,
            status=submission.status or 'pending',
            grade=float(submission.grade) if submission.grade else None,
            feedback=submission.feedback,
            reviewed_at=submission.reviewed_at,
            reviewed_by=submission.reviewed_by,
            submission_type=sub_type,
            exam_type=exam_type,
            student_name=student.name if student else None,
            deadline_title=deadline.title if deadline else None,
        )
        result.append(submission_response)

    # Inclure aussi les soumissions legacy (table student_submissions) - avec try/except
    # car la table peut ne pas exister en production
    try:
        legacy_query = db.query(StudentSubmission)
        if current_user.role == "student":
            legacy_query = legacy_query.filter(StudentSubmission.student_id == current_user.id)
        elif current_user.role == "teacher":
            student_ids_res = db.query(User.id).filter(User.teacher_id == current_user.id).all()
            student_ids = [s[0] for s in student_ids_res]
            if student_ids:
                legacy_query = legacy_query.filter(StudentSubmission.student_id.in_(student_ids))
            else:
                legacy_query = legacy_query.filter(StudentSubmission.id == -1)

        if student_id and current_user.role in ["teacher", "admin"]:
            legacy_query = legacy_query.filter(StudentSubmission.student_id == student_id)

        legacy_submissions = legacy_query.all()

        for ls in legacy_submissions:
            student = db.query(User).filter(User.id == ls.student_id).first()
            legacy_exam_type = "E4" if ls.submission_type == "E4_SITUATION" else ("E6" if ls.submission_type == "E6_CR" else "ALL")
            legacy_response = SubmissionResponse(
                id=ls.id + 100000,
                student_id=ls.student_id,
                deadline_id=None,
                file_url=ls.file_url,
                file_name=ls.title,
                submitted_at=datetime.combine(ls.date, datetime.min.time(), tzinfo=timezone.utc) if ls.date else datetime.now(timezone.utc),
                status='pending',
                grade=None,
                feedback=None,
                reviewed_at=None,
                reviewed_by=None,
                submission_type=ls.submission_type,
                exam_type=legacy_exam_type,
                student_name=student.name if student else None,
                deadline_title=ls.title
            )
            result.append(legacy_response)
    except Exception as e:
        print(f"⚠️ Legacy submissions query failed (table may not exist): {e}")
        db.rollback()

    # Trier par date décroissante (normaliser en UTC pour éviter naive vs aware)
    def _sort_key(x):
        dt = x.submitted_at
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt
    result.sort(key=_sort_key, reverse=True)

    return result


@router.get("/{submission_id}", response_model=SubmissionResponse)
def get_submission(
    submission_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Récupérer une soumission par ID"""
    submission = db.query(Submission).filter(Submission.id == submission_id).first()
    
    if not submission:
        raise HTTPException(status_code=404, detail="Soumission non trouvée")
    
    # Vérifier les permissions
    if current_user.role == "student" and submission.student_id != current_user.id:
        raise HTTPException(status_code=403, detail="Accès non autorisé")
    
    if current_user.role == "teacher":
        student = db.query(User).filter(User.id == submission.student_id).first()
        if student and student.teacher_id != current_user.id:
            raise HTTPException(status_code=403, detail="Accès non autorisé")
    
    student = db.query(User).filter(User.id == submission.student_id).first()
    deadline = db.query(Deadline).filter(Deadline.id == submission.deadline_id).first()

    return submission_to_response(
        submission,
        student.name if student else None,
        deadline.title if deadline else None,
        deadline.exam_type if deadline else None,
    )


@router.put("/{submission_id}/review", response_model=SubmissionResponse)
def review_submission(
    submission_id: int,
    review_data: SubmissionReview,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Noter et commenter une soumission (professeur uniquement)"""
    if current_user.role not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="Seuls les professeurs peuvent noter les soumissions")
    
    submission = db.query(Submission).filter(Submission.id == submission_id).first()
    
    if not submission:
        raise HTTPException(status_code=404, detail="Soumission non trouvée")
    
    # Vérifier que l'élève appartient au prof (sauf admin)
    if current_user.role == "teacher":
        student = db.query(User).filter(User.id == submission.student_id).first()
        if student and student.teacher_id != current_user.id:
            raise HTTPException(status_code=403, detail="Vous ne pouvez noter que vos propres élèves")
    
    # Mettre à jour la soumission
    submission.status = review_data.status
    submission.grade = review_data.grade
    submission.feedback = review_data.feedback
    submission.reviewed_at = datetime.now()
    submission.reviewed_by = current_user.id
    
    db.commit()
    db.refresh(submission)
    
    deadline = db.query(Deadline).filter(Deadline.id == submission.deadline_id).first()
    
    return submission_to_response(
        submission,
        student.name if student else None,
        deadline.title if deadline else None,
        deadline.exam_type if deadline else None,
    )


@router.delete("/{submission_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_submission(
    submission_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Supprimer une soumission"""
    submission = db.query(Submission).filter(Submission.id == submission_id).first()
    
    if not submission:
        raise HTTPException(status_code=404, detail="Soumission non trouvée")
    
    # Seul l'élève peut supprimer sa propre soumission (avant notation)
    if current_user.role == "student":
        if submission.student_id != current_user.id:
            raise HTTPException(status_code=403, detail="Accès non autorisé")
        if submission.status != 'pending':
            raise HTTPException(status_code=400, detail="Vous ne pouvez pas supprimer une soumission déjà notée")
    
    # Le prof peut toujours supprimer (ainsi que les admins)
    elif current_user.role == "teacher":
        student = db.query(User).filter(User.id == submission.student_id).first()
        if student and student.teacher_id != current_user.id:
            raise HTTPException(status_code=403, detail="Accès non autorisé")
    
    # Supprimer le fichier si existe
    if submission.file_url:
        file_path = Path(".") / submission.file_url.lstrip("/")
        if file_path.exists():
            file_path.unlink()
    
    db.delete(submission)
    db.commit()
    
    return None
