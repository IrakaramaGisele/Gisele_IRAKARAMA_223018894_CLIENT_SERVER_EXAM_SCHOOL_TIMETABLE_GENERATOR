
from django.db import models


class Teacher(models.Model):
    name = models.TextField()

    class Meta:
        managed = False
        db_table = 'practice"."teachers'


class Room(models.Model):
    name = models.TextField()

    class Meta:
        managed = False
        db_table = 'practice"."rooms'


class Subject(models.Model):
    name = models.TextField()
    periods_per_week = models.IntegerField()

    class Meta:
        managed = False
        db_table = 'public"."subjects'


class SchoolClass(models.Model):
    name = models.TextField()
    created_at = models.DateTimeField()

    class Meta:
        managed = False
        db_table = 'public"."classes'

    def __str__(self):
        return self.name


class Slot(models.Model):
    day = models.IntegerField()
    period = models.IntegerField()
    class_name = models.TextField(db_column='class')

    teacher = models.ForeignKey(
        Teacher,
        on_delete=models.PROTECT,
        db_column='teacher_id',
        related_name='slots'
    )

    room = models.ForeignKey(
        Room,
        on_delete=models.PROTECT,
        db_column='room_id',
        related_name='slots'
    )

    subject = models.ForeignKey(
        Subject,
        on_delete=models.PROTECT,
        db_column='subject_id',
        related_name='slots',
        null=True,
        blank=True
    )

    class Meta:
        managed = False
        db_table = 'practice"."slots'
