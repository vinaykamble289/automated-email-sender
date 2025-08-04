import os
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.prompts import PromptTemplate
from langchain.tools import WikipediaQueryRun
from langchain.utilities import WikipediaAPIWrapper
from apscheduler.schedulers.background import BackgroundScheduler
import smtplib
from email.mime.text import MIMEText
import time

os.environ["GOOGLE_API_KEY"] = "AIzaSyBUWSedwDXFSHAALILUD0B0Jzyhm_MI3YM"
llm = ChatGoogleGenerativeAI(model="models/gemini-2.0-flash", temperature=0.7)
wiki_tool = WikipediaQueryRun(api_wrapper=WikipediaAPIWrapper())
scheduler = BackgroundScheduler()
scheduler.start()

email_prompt = PromptTemplate(
    input_variables=["name", "interest", "email", "context"],
    template="""
Hi {name},

We noticed you're interested in "{interest}". Here's something insightful we found:

{context}

Hope this adds value to your journey. Feel free to reply to this email ({email}) if you'd like more resources!

Warm regards,
LangChain Team
"""
)

def generate_personalized_email(user_data):
    # 1. Get Wikipedia results
    search_result = wiki_tool.run(user_data["interest"])
    
    # 2. Construct rich natural prompt
    custom_prompt = f"""
You are an assistant working for LangChain, helping users explore their interests through AI-powered summaries.
A user has shown interest in: "{user_data['interest']}".
Generate a well-structured, friendly, and professional email using the following details:

- User Name: {user_data['name']}
- User Email: {user_data['email']}
- Interest Topic: {user_data['interest']}
- Research Content: {search_result}

Instructions:
- Greet the user by name.
- Mention LangChain as a platform for building AI applications.
- Include informative summaries (2–3 bullet points or short paragraphs) from the research content.
- Add a thoughtful follow-up question (e.g., about webinar, newsletter, or more insights).
- End with a warm and professional closing.
- Do NOT return markdown or bullet formatting, just plain text.

Output only the final email content.
"""

    # 3. Generate email using Gemini
    response = llm.invoke(custom_prompt)
    return response.content



def send_email(to_email, subject, body):
    sender_email = "vinaykamble289@gmail.com"
    sender_password = "bmie soce blor xygt"

    msg = MIMEText(body)
    msg["Subject"] = subject
    msg["From"] = sender_email
    msg["To"] = to_email

    with smtplib.SMTP_SSL("smtp.gmail.com", 465) as smtp:
        smtp.login(sender_email, sender_password)
        smtp.send_message(msg)

def schedule_email(user_data, content):
    try:
        # Handle both 'interest' and 'interests' keys
        interest = user_data.get("interest") or user_data.get("interests", "Technology")
        
        # Use a default time if preferred_time is not provided
        run_time = user_data.get("preferred_time", "2025-07-14T10:00:00")
        
        scheduler.add_job(send_email, 'date', run_date=run_time, args=[
            user_data["email"], f"Insights on {interest}", content
        ])
        
        print(f"📅 Email scheduled for {user_data['name']} at {run_time}")
        
    except Exception as e:
        print(f"❌ Error scheduling email: {str(e)}")
