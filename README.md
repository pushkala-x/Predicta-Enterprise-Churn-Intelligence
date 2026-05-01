# 🚀 Project: Predicta - Customer Churn Intelligence

## 1. Project Explanation
**What is Customer Churn?**
Customer churn (or attrition) occurs when customers stop doing business with a company. In subscription models (SaaS, Telecom), it's the "silent killer" of growth.

**Why it matters:**
- **Cost**: Acquiring a new customer is 5-25x more expensive than retaining an existing one.
- **Revenue**: High churn reduces Customer Lifetime Value (LTV).
- **Insight**: Churn drivers help fix product-market fit issues.

---

## 2. Tech Stack
This project uses **Option C (Advanced)**:
- **Backend**: Node.js/Express (Simulation & Scoring API)
- **Frontend**: React (Vite) + Tailwind CSS
- **AI/ML**: Statistical Scoring + Gemini 1.5 Pro for Explainability (SHAP-style insights)
- **Data Visuals**: Recharts
- **Animations**: Motion

---

## 3. Project Architecture
1. **Data Layer**: Synthetic data generation simulating usage, billing, and support behavior.
2. **Analytic Layer**: Feature engineering (Engagement scores, Price sensitivity).
3. **Inference Layer**: Classification logic identifying "At-Risk" segments.
4. **Action Layer**: AI-generated retention strategies tailored to specific churn drivers.

---

## 4. Installation Guide
1. **Clone the Repo**
2. **Install Deps**: `npm install`
3. **Set Environment Variables**: Add `GEMINI_API_KEY` to your secrets.
4. **Run**: `npm run dev`

---

## 5. Implementation Details
The model evaluates:
- **Engagement Rate**: Active days / Billing period.
- **Support Intensity**: Ticket frequency vs. SLA breaches.
- **Usage Velocity**: Change in monthly usage hours over time.

---

## 6. Proof Strategy & Portfolio Tips
- **Day 1**: Define the churn target and build the data schema.
- **Day 2**: Implement the scoring logic and EDA dashboard.
- **Day 3**: Integrate LLM explainability for "Retention Playbooks."
- **Day 4**: Design the "Success-Ops" UI.
- **Day 5**: Document everything and record a demo for LinkedIn.
