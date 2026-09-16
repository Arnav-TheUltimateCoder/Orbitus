
import logging
from abc import ABC, abstractmethod
from typing import Dict, Any

logger = logging.getLogger(__name__)

class NotificationProvider(ABC):
    @abstractmethod
    def send_message(self, recipient: str, message: str, metadata: Dict[str, Any] = None) -> bool:
        pass

class MockWhatsAppProvider(NotificationProvider):
    """
    Mock provider for WhatsApp messaging to satisfy the WhatsApp-Ready Architecture 
    requirement without needing active credentials.
    """
    def send_message(self, recipient: str, message: str, metadata: Dict[str, Any] = None) -> bool:
        logger.info(f"[Mock WhatsApp] Sent to {recipient}: {message} | Meta: {metadata}")
        # In a real scenario, requests.post to Meta Graph API here
        return True

class MockSMSProvider(NotificationProvider):
    def send_message(self, recipient: str, message: str, metadata: Dict[str, Any] = None) -> bool:
        logger.info(f"[Mock SMS] Sent to {recipient}: {message}")
        return True

class NotificationService:
    def __init__(self):
        # Could inject real providers based on environment variables
        self.whatsapp = MockWhatsAppProvider()
        self.sms = MockSMSProvider()

    def send_fee_reminder(self, phone: str, student_name: str, amount: float):
        message = f"Dear Parent, a fee of Rs. {amount} is pending for {student_name}. Please pay via Orbitus to avoid late fees."
        return self.whatsapp.send_message(phone, message, {"type": "fee_reminder"})

    def send_attendance_alert(self, phone: str, student_name: str, date: str):
        message = f"Alert: {student_name} is marked ABSENT today ({date})."
        return self.sms.send_message(phone, message, {"type": "attendance_alert"})

notification_service = NotificationService()

