
from types import SimpleNamespace
from contextlib import nullcontext
from unittest.mock import MagicMock, patch

from django.test import SimpleTestCase
from django.db import IntegrityError
from rest_framework import serializers
from rest_framework.response import Response

from .serializers import SlotSerializer
from .views import RaceSafeMixin


class SlotSerializerValidationTests(SimpleTestCase):

    def setUp(self):
        self.teacher = SimpleNamespace(id=1)
        self.room = SimpleNamespace(id=1)

        self.instance = SimpleNamespace(
            pk=10,
            teacher=self.teacher,
            room=self.room,
            day=1,
            period=1,
        )

    @patch("api.serializers.Slot.objects.all")
    def test_valid_lesson_has_no_conflict(self, mock_all):
        queryset = MagicMock()
        mock_all.return_value = queryset
        queryset.filter.return_value.exists.return_value = False

        serializer = SlotSerializer()

        result = serializer.validate({
            "teacher": self.teacher,
            "room": self.room,
            "day": 1,
            "period": 2,
        })

        self.assertEqual(result["day"], 1)
        self.assertEqual(result["period"], 2)

    @patch("api.serializers.Slot.objects.all")
    def test_teacher_conflict_is_rejected(self, mock_all):
        queryset = MagicMock()
        mock_all.return_value = queryset
        queryset.filter.return_value.exists.return_value = True

        serializer = SlotSerializer()

        with self.assertRaises(serializers.ValidationError) as error:
            serializer.validate({
                "teacher": self.teacher,
                "room": self.room,
                "day": 1,
                "period": 1,
            })

        self.assertIn("teacher", error.exception.detail)

    @patch("api.serializers.Slot.objects.all")
    def test_room_conflict_is_rejected(self, mock_all):
        queryset = MagicMock()
        mock_all.return_value = queryset
        queryset.filter.return_value.exists.side_effect = [False, True]

        serializer = SlotSerializer()

        with self.assertRaises(serializers.ValidationError) as error:
            serializer.validate({
                "teacher": self.teacher,
                "room": self.room,
                "day": 1,
                "period": 1,
            })

        self.assertIn("room", error.exception.detail)

    @patch("api.serializers.Slot.objects.all")
    def test_update_excludes_current_lesson(self, mock_all):
        queryset = MagicMock()
        mock_all.return_value = queryset
        queryset.exclude.return_value = queryset
        queryset.filter.return_value.exists.return_value = False

        serializer = SlotSerializer(instance=self.instance)

        result = serializer.validate({
            "teacher": self.teacher,
            "room": self.room,
            "day": 1,
            "period": 2,
        })

        queryset.exclude.assert_called_once_with(pk=10)
        self.assertEqual(result["period"], 2)


class RaceSafeMixinTests(SimpleTestCase):

    def setUp(self):
        self.mixin = RaceSafeMixin()

    def make_integrity_error(self, constraint_name):
        error = IntegrityError("Database conflict")

        cause = Exception("PostgreSQL constraint violation")
        cause.diag = SimpleNamespace(
            constraint_name=constraint_name
        )

        error.__cause__ = cause
        return error

    @patch("api.views.transaction.atomic")
    def test_successful_operation_returns_original_response(self, mock_atomic):
        mock_atomic.return_value = nullcontext()

        expected = Response({"detail": "Success"})

        result = self.mixin.handle_integrity(lambda: expected)

        self.assertIs(result, expected)

    @patch("api.views.transaction.atomic")
    def test_teacher_database_conflict_returns_clear_message(self, mock_atomic):
        mock_atomic.return_value = nullcontext()

        error = self.make_integrity_error(
            "slots_teacher_id_day_period_key"
        )

        def failing_operation():
            raise error

        result = self.mixin.handle_integrity(failing_operation)

        self.assertEqual(result.status_code, 400)
        self.assertEqual(result.data["conflict_type"], "teacher")
        self.assertIn("teacher already has", result.data["detail"])

    @patch("api.views.transaction.atomic")
    def test_room_database_conflict_returns_clear_message(self, mock_atomic):
        mock_atomic.return_value = nullcontext()

        error = self.make_integrity_error(
            "slots_room_id_day_period_key"
        )

        def failing_operation():
            raise error

        result = self.mixin.handle_integrity(failing_operation)

        self.assertEqual(result.status_code, 400)
        self.assertEqual(result.data["conflict_type"], "room")
        self.assertIn("room is already booked", result.data["detail"])

    @patch("api.views.transaction.atomic")
    def test_unknown_database_conflict_returns_generic_message(self, mock_atomic):
        mock_atomic.return_value = nullcontext()

        error = self.make_integrity_error("unknown_constraint")

        def failing_operation():
            raise error

        result = self.mixin.handle_integrity(failing_operation)

        self.assertEqual(result.status_code, 400)
        self.assertEqual(result.data["conflict_type"], "schedule")
        self.assertIn("conflicts with an existing", result.data["detail"])
