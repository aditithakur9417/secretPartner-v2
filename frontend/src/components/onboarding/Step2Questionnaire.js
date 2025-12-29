import { useState, useEffect } from 'react';
import { Sparkles, ChevronRight } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Step2Questionnaire = ({ userId, onComplete }) => {
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchQuestionnaire();
  }, []);

  const fetchQuestionnaire = async () => {
    try {
      const response = await fetch(`${API}/onboarding/questionnaire`);
      if (response.ok) {
        const data = await response.json();
        setQuestions(data.questions);
      }
    } catch (error) {
      console.error('Error fetching questionnaire:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = async (optionIndex) => {
    const currentQuestion = questions[currentQuestionIndex];
    const newAnswer = {
      question_id: currentQuestion.id,
      selected_option: optionIndex
    };

    const updatedAnswers = [...answers, newAnswer];
    setAnswers(updatedAnswers);

    // If last question, save and complete
    if (currentQuestionIndex === questions.length - 1) {
      setSaving(true);
      try {
        const response = await fetch(`${API}/onboarding/questionnaire?user_id=${userId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedAnswers)
        });

        if (response.ok) {
          onComplete(updatedAnswers);
        }
      } catch (error) {
        console.error('Error saving questionnaire:', error);
        alert('Something went wrong. Please try again.');
      } finally {
        setSaving(false);
      }
    } else {
      // Move to next question
      setTimeout(() => {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
      }, 300);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 flex items-center justify-center min-h-[60vh]">
        <div className="text-white text-xl">Loading questions...</div>
      </div>
    );
  }

  if (saving) {
    return (
      <div className="container mx-auto px-4 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <Sparkles className="w-16 h-16 text-yellow-400 mx-auto mb-4 animate-spin" />
          <div className="text-white text-xl">Analyzing your answers...</div>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="container mx-auto px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Get to Know You</h1>
          <p className="text-gray-300">Question {currentQuestionIndex + 1} of {questions.length}</p>
          
          {/* Progress Bar */}
          <div className="mt-4 h-2 bg-white bg-opacity-20 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-purple-400 to-pink-400 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-3xl p-8 border border-white border-opacity-20 min-h-[400px] flex flex-col justify-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-8 text-center">
            {currentQuestion.question}
          </h2>

          {/* Options */}
          <div className="space-y-4">
            {currentQuestion.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswer(index)}
                className="w-full text-left py-5 px-6 rounded-2xl bg-white bg-opacity-20 text-white hover:bg-opacity-30 transition-all transform hover:scale-105 hover:shadow-lg group"
                data-testid={`question-option-${index}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-lg font-medium">{option.text}</span>
                  <ChevronRight className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Back Button */}
        {currentQuestionIndex > 0 && (
          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setCurrentQuestionIndex(currentQuestionIndex - 1);
                setAnswers(answers.slice(0, -1));
              }}
              className="text-gray-300 hover:text-white transition-colors"
            >
              ← Previous question
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Step2Questionnaire;