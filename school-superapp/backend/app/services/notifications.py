def build_notification(topic: str, message: str, audience: list[str]) -> dict:
    return {
        "topic": topic,
        "message": message,
        "audience": audience,
        "delivery": "push-ready",
    }
