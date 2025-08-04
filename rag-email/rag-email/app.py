from flask import Flask, request, jsonify
from nlp_parser import parse_user_input
from email_utils import generate_personalized_email, schedule_email
from flask_cors import CORS, cross_origin
app = Flask(__name__)
CORS(app)


@app.route("/chat", methods=["POST"])
@cross_origin(origin='http://localhost:5173')
def handle_chat():
    user_message = request.json["message"]
    user_data = parse_user_input(user_message)

    if not user_data:
        return jsonify({"response": "Sorry, I couldn't extract enough info. Please try again."})

    email_content = generate_personalized_email(user_data)
    schedule_email(user_data, email_content)

    return jsonify({"response": f"Thanks {user_data['name']}! You'll receive an email on '{user_data['interest']}' at {user_data['preferred_time']}."})

if __name__ == "__main__":
    app.run(debug=True)
