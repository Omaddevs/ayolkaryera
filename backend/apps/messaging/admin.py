from django.contrib import admin
from .models import Conversation, Message


class MessageInline(admin.TabularInline):
    model  = Message
    extra  = 0
    fields = ['sender', 'text', 'is_read', 'created_at']
    readonly_fields = ['created_at']


@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    list_display   = ['id', 'get_participants', 'updated_at']
    inlines        = [MessageInline]
    filter_horizontal = ['participants']
    ordering       = ['-updated_at']

    def get_participants(self, obj):
        return ', '.join(str(u) for u in obj.participants.all()[:3])
    get_participants.short_description = "Ishtirokchilar"


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display  = ['sender', 'conversation', 'text', 'is_read', 'created_at']
    list_filter   = ['is_read']
    search_fields = ['sender__email', 'text']
    ordering      = ['-created_at']
