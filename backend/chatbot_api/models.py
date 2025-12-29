from django.db import models

class ConversationEntry(models.Model):
    user_id = models.CharField(max_length=128)
    role = models.CharField(max_length=10)  # user / bot
    text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user_id} | {self.role} | {self.text[:50]}"
