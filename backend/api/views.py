
from django.db import IntegrityError, transaction
from django.db.models import Count
from django.db.models.deletion import ProtectedError

from rest_framework import generics
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Teacher, Room, Subject, SchoolClass, Slot
from .serializers import (
    TeacherSerializer,
    RoomSerializer,
    SubjectSerializer,
    SchoolClassSerializer,
    SlotSerializer,
)


class SafeDeleteMixin:
    """Return HTTP 400 when a record is still used by timetable slots."""

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {
                    "detail": (
                        "Cannot delete: this record is used by timetable slots."
                    )
                },
                status=400,
            )


class TeacherList(generics.ListCreateAPIView):
    queryset = Teacher.objects.all().order_by("id")
    serializer_class = TeacherSerializer


class TeacherDetail(SafeDeleteMixin, generics.RetrieveUpdateDestroyAPIView):
    queryset = Teacher.objects.all()
    serializer_class = TeacherSerializer


class RoomList(generics.ListCreateAPIView):
    queryset = Room.objects.all().order_by("id")
    serializer_class = RoomSerializer


class RoomDetail(SafeDeleteMixin, generics.RetrieveUpdateDestroyAPIView):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer


class SubjectList(generics.ListAPIView):
    queryset = Subject.objects.all().order_by("id")
    serializer_class = SubjectSerializer


class SchoolClassList(generics.ListAPIView):
    """Return the existing classes from Supabase."""

    queryset = SchoolClass.objects.all().order_by("id")
    serializer_class = SchoolClassSerializer


class RaceSafeMixin:
    """Handle database conflicts safely during concurrent scheduling."""

    def handle_integrity(self, func, *args, **kwargs):
        try:
            with transaction.atomic():
                return func(*args, **kwargs)

        except IntegrityError as exc:
            cause = exc.__cause__
            diagnostic = getattr(cause, "diag", None)
            constraint = getattr(diagnostic, "constraint_name", "")

            if constraint == "slots_teacher_id_day_period_key":
                message = (
                    "Schedule conflict: this teacher already has "
                    "a lesson at that time. Choose another time."
                )
                conflict_type = "teacher"

            elif constraint == "slots_room_id_day_period_key":
                message = (
                    "Schedule conflict: this room is already booked "
                    "at that time. Choose another room or time."
                )
                conflict_type = "room"

            else:
                message = (
                    "This lesson conflicts with an existing "
                    "schedule. Please choose another time or room."
                )
                conflict_type = "schedule"

            return Response(
                {
                    "detail": message,
                    "conflict_type": conflict_type,
                },
                status=400,
            )


class SlotList(RaceSafeMixin, generics.ListCreateAPIView):
    serializer_class = SlotSerializer

    def get_queryset(self):
        qs = Slot.objects.all().order_by("day", "period", "id")

        for param in ("teacher", "room", "day"):
            value = self.request.query_params.get(param)

            if value and value.isdigit():
                field = param if param == "day" else f"{param}_id"
                qs = qs.filter(**{field: int(value)})

        return qs

    def create(self, request, *args, **kwargs):
        return self.handle_integrity(
            super().create, request, *args, **kwargs
        )


class SlotDetail(RaceSafeMixin, generics.RetrieveUpdateDestroyAPIView):
    queryset = Slot.objects.all()
    serializer_class = SlotSerializer

    def update(self, request, *args, **kwargs):
        return self.handle_integrity(
            super().update, request, *args, **kwargs
        )


class TeachingHours(APIView):
    """One scheduled period equals one teaching hour."""

    def get(self, request):
        teachers = Teacher.objects.annotate(
            periods=Count("slots")
        ).order_by("id")

        data = []

        for teacher in teachers:
            data.append({
                "teacher_id": teacher.id,
                "teacher": teacher.name,
                "periods_per_week": teacher.periods,
                "hours_per_week": teacher.periods,
            })

        return Response(data)


class Me(APIView):
    def get(self, request):
        return Response({
            "id": request.user.id,
            "email": request.user.email,
            "role": request.user.role,
        })
