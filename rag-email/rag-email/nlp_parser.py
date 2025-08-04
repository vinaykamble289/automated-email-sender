import re
import dateparser
from datetime import datetime
from email_validator import validate_email, EmailNotValidError

def parse_user_input(message):
    try:
        message = message.lower().strip()

        # Extract email
        email_match = re.search(r"[\w\.-]+@[\w\.-]+", message)
        email = email_match.group() if email_match else None
        try:
            valid = validate_email(email)
            email = valid.email  # Cleaned email
        except EmailNotValidError as e:
            print(f"❌ Invalid email: {e}")
            return None
        # Extract name
        name_match = re.search(r"(?:my name is|i am|i'm)\s+([a-zA-Z]+)", message)
        name = name_match.group(1).capitalize() if name_match else "User"

        # Extract interest
        interest_match = re.search(r"(?:interested in|want info on|about|curious about|regarding)\s+(.+?)(?:\.|,|$)", message)
        interest = interest_match.group(1).strip() if interest_match else "technology"

        # Extract preferred time
        time_match = re.search(r"(?:at|by|around|on)\s+(.+?)(?:\.|,|$|\?)", message)
        preferred_time = None
        if time_match:
            time_raw = time_match.group(1).strip().strip("?.,")
            preferred_time = dateparser.parse(
                time_raw,
                settings={"PREFER_DATES_FROM": "future"}  # Removed RELATIVE_BASE
            )
            if preferred_time:
                preferred_time = str(preferred_time)

        return {
            "name": name,
            "email": email,
            "interest": interest,
            "preferred_time": preferred_time
        }

    except Exception as e:
        print("❌ NLP Parsing failed:", e)
        return None
