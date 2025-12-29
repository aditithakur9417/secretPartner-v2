import { useState } from 'react';
import Step1Basic from '@/components/onboarding/Step1Basic';
import Step2Questionnaire from '@/components/onboarding/Step2Questionnaire';
import Step3Destiny from '@/components/onboarding/Step3Destiny';

const Onboarding = ({ userId, onComplete }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [basicInfo, setBasicInfo] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [destinyIdentity, setDestinyIdentity] = useState(null);

  const handleBasicComplete = (data) => {
    setBasicInfo(data);
    setCurrentStep(2);
  };

  const handleQuestionnaireComplete = (data) => {
    setAnswers(data);
    setCurrentStep(3);
  };

  const handleDestinyComplete = (data) => {
    setDestinyIdentity(data);
    onComplete();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-blue-900">
      {/* Progress Indicator */}
      <div className="fixed top-0 left-0 right-0 bg-black bg-opacity-30 backdrop-blur-sm z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-center space-x-2">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                    currentStep >= step
                      ? 'bg-gradient-to-r from-purple-400 to-pink-400 text-white scale-110'
                      : 'bg-gray-700 text-gray-400'
                  }`}
                >
                  {step}
                </div>
                {step < 3 && (
                  <div
                    className={`w-16 h-1 mx-2 transition-all ${
                      currentStep > step ? 'bg-gradient-to-r from-purple-400 to-pink-400' : 'bg-gray-700'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Step Content */}
      <div className="pt-24 pb-12">
        {currentStep === 1 && <Step1Basic userId={userId} onComplete={handleBasicComplete} />}
        {currentStep === 2 && <Step2Questionnaire userId={userId} onComplete={handleQuestionnaireComplete} />}
        {currentStep === 3 && <Step3Destiny userId={userId} onComplete={handleDestinyComplete} />}
      </div>
    </div>
  );
};

export default Onboarding;