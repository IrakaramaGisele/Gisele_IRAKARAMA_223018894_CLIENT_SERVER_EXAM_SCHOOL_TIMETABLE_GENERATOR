
from django.urls import path
from . import views

urlpatterns = [
    # Teachers
    path('teachers/', views.TeacherList.as_view()),
    path('teachers/<int:pk>/', views.TeacherDetail.as_view()),

    # Rooms
    path('rooms/', views.RoomList.as_view()),
    path('rooms/<int:pk>/', views.RoomDetail.as_view()),

    # Subjects
    path('subjects/', views.SubjectList.as_view()),

    # Classes
    path('classes/', views.SchoolClassList.as_view()),

    # Timetable lessons
    path('slots/', views.SlotList.as_view()),
    path('slots/<int:pk>/', views.SlotDetail.as_view()),

    # Analytics
    path('analytics/teaching-hours/', views.TeachingHours.as_view()),

    # Authenticated user
    path('me/', views.Me.as_view()),
]
