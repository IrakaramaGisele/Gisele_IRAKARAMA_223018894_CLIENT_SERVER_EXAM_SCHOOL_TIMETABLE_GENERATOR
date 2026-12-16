
from rest_framework import serializers
from .models import Teacher, Room, Subject, SchoolClass, Slot


class TeacherSerializer(serializers.ModelSerializer):
    class Meta:
        model = Teacher
        fields = ['id', 'name']


class RoomSerializer(serializers.ModelSerializer):
    class Meta:
        model = Room
        fields = ['id', 'name']


class SubjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subject
        fields = ['id', 'name', 'periods_per_week']


class SchoolClassSerializer(serializers.ModelSerializer):
    class Meta:
        model = SchoolClass
        fields = ['id', 'name']


class SlotSerializer(serializers.ModelSerializer):
    class Meta:
        model = Slot
        fields = [
            'id',
            'day',
            'period',
            'class_name',
            'teacher',
            'room',
            'subject'
        ]
        extra_kwargs = {
            'day': {'min_value': 1, 'max_value': 5},
            'period': {'min_value': 1, 'max_value': 8},
            'subject': {'required': False, 'allow_null': True},
        }

    def validate(self, attrs):
        def current(field):
            if field in attrs:
                return attrs[field]
            return getattr(self.instance, field, None)

        teacher = current('teacher')
        room = current('room')
        day = current('day')
        period = current('period')

        others = Slot.objects.all()

        if self.instance:
            others = others.exclude(pk=self.instance.pk)

        if others.filter(
            teacher=teacher, day=day, period=period
        ).exists():
            raise serializers.ValidationError({
                'teacher': 'This teacher is already teaching in this period.'
            })

        if others.filter(
            room=room, day=day, period=period
        ).exists():
            raise serializers.ValidationError({
                'room': 'This room is already in use in this period.'
            })

        return attrs
