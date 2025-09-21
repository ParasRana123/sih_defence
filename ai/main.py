# templates/ just for the testing purpose will not be included in any of the further versions
# We would be directly uploading reports to the blockchain along with evidences

from flask import Flask , request , jsonify , render_template
from sklearn.feature_extraction.text import TfidfVectorizer
import joblib
from PIL import Image
import numpy as np
import pytesseract
import os

model = joblib.load("layer1.pkl")
vectorizer = joblib.load("tfidf.pkl")

label_mapping = {
    0 : "Benign",
    1 : "Phising",
    2 : "Spam"
}

app = Flask(__name__)

@app.route('/')
def home():
    return render_template("index.html")

@app.route('/predict' , methods=['POST'])
def predict():
    try:
        text = None
        if "message" in request.form:
            text = request.form['message']

        elif "file" in request.files:
            file = request.files["file"]
            if file:
                img = Image.open(file.stream)
                text = pytesseract.image_to_string(img)
        
        if not text or text.strip() == "":
            return jsonify({"error": "No text or file provided"}), 400
        
        X = vectorizer.transform([text])
        prediction = model.predict(X)[0]
        proba = model.predict_proba(X)[0]
        predicted_label = label_mapping.get(int(prediction) , "Unkown")
        confidence = round(float(np.max(proba)) * 100 , 2)

        return jsonify({
            "input_text": text.strip(),
            "prediction": predicted_label,
            "confidence" : confidence,
        })
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    
if __name__ == '__main__':
    app.run(debug=True)