import React from 'react';
import { QUESTION_TYPES } from '../../utils/quizValidation';

/**
 * QuestionPreview Component
 * Displays a preview of a single question with its options and details
 */
export default function QuestionPreview({ 
  question, 
  index, 
  showValidation = false, 
  validation = null,
  className = "" 
}) {
  if (!question) return null;

  const { question_text, question_type, options, explanation, points, correct_answer } = question;
  const hasErrors = validation && !validation.isValid;
  const hasWarnings = validation && validation.warnings.length > 0;

  return (
    <div className={`bg-white border rounded-lg p-4 ${hasErrors ? 'border-red-300 bg-red-50' : hasWarnings ? 'border-yellow-300 bg-yellow-50' : 'border-gray-200'} ${className}`}>
      {/* Question Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded">
            Question {index + 1}
          </span>
          <span className={`text-xs font-medium px-2.5 py-0.5 rounded ${
            question_type === QUESTION_TYPES.MULTIPLE_CHOICE ? 'bg-green-100 text-green-800' :
            question_type === QUESTION_TYPES.TRUE_FALSE ? 'bg-purple-100 text-purple-800' :
            'bg-orange-100 text-orange-800'
          }`}>
            {question_type.replace('_', ' ').toUpperCase()}
          </span>
          {points && (
            <span className="bg-gray-100 text-gray-800 text-xs font-medium px-2.5 py-0.5 rounded">
              {points} point{points !== 1 ? 's' : ''}
            </span>
          )}
        </div>
        
        {showValidation && (
          <div className="flex items-center space-x-1">
            {hasErrors && (
              <span className="text-red-500 text-sm">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </span>
            )}
            {hasWarnings && !hasErrors && (
              <span className="text-yellow-500 text-sm">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </span>
            )}
            {!hasErrors && !hasWarnings && (
              <span className="text-green-500 text-sm">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Question Text */}
      <div className="mb-4">
        <h4 className="text-gray-900 font-medium text-sm mb-2">Question:</h4>
        <p className="text-gray-700 text-sm leading-relaxed">{question_text}</p>
      </div>

      {/* Options/Answers */}
      <div className="mb-4">
        {question_type === QUESTION_TYPES.MULTIPLE_CHOICE && (
          <>
            <h5 className="text-gray-900 font-medium text-sm mb-2">Options:</h5>
            <div className="space-y-2">
              {options && options.map((option, optionIndex) => (
                <div key={optionIndex} className={`flex items-center space-x-2 p-2 rounded ${
                  option.is_correct ? 'bg-green-100 border border-green-300' : 'bg-gray-50 border border-gray-200'
                }`}>
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium ${
                    option.is_correct ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
                  }`}>
                    {String.fromCharCode(65 + optionIndex)}
                  </span>
                  <span className={`text-sm ${option.is_correct ? 'text-green-800 font-medium' : 'text-gray-700'}`}>
                    {option.text}
                  </span>
                  {option.is_correct && (
                    <span className="text-green-600 text-xs font-medium ml-auto">
                      ✓ Correct
                    </span>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {question_type === QUESTION_TYPES.TRUE_FALSE && (
          <>
            <h5 className="text-gray-900 font-medium text-sm mb-2">Answer:</h5>
            <div className={`flex items-center space-x-2 p-2 rounded ${
              correct_answer ? 'bg-green-100 border border-green-300' : 'bg-red-100 border border-red-300'
            }`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-medium ${
                correct_answer ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
              }`}>
                {correct_answer ? 'T' : 'F'}
              </span>
              <span className={`text-sm font-medium ${
                correct_answer ? 'text-green-800' : 'text-red-800'
              }`}>
                {correct_answer ? 'True' : 'False'}
              </span>
            </div>
          </>
        )}

        {question_type === QUESTION_TYPES.SHORT_ANSWER && (
          <>
            <h5 className="text-gray-900 font-medium text-sm mb-2">Correct Answer:</h5>
            <div className="bg-green-100 border border-green-300 p-2 rounded">
              <span className="text-green-800 text-sm font-medium">{correct_answer}</span>
            </div>
            {question.acceptable_answers && question.acceptable_answers.length > 0 && (
              <>
                <h5 className="text-gray-900 font-medium text-sm mb-2 mt-3">Acceptable Alternatives:</h5>
                <div className="space-y-1">
                  {question.acceptable_answers.map((alt, altIndex) => (
                    <div key={altIndex} className="bg-gray-100 border border-gray-300 p-2 rounded">
                      <span className="text-gray-700 text-sm">{alt}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* Explanation */}
      {explanation && (
        <div className="mb-4">
          <h5 className="text-gray-900 font-medium text-sm mb-2">Explanation:</h5>
          <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-2 rounded">
            {explanation}
          </p>
        </div>
      )}

      {/* Validation Messages */}
      {showValidation && validation && (
        <div className="mt-3 space-y-1">
          {validation.errors.map((error, errorIndex) => (
            <div key={errorIndex} className="text-red-600 text-xs flex items-start space-x-1">
              <svg className="w-3 h-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          ))}
          {validation.warnings.map((warning, warningIndex) => (
            <div key={warningIndex} className="text-yellow-600 text-xs flex items-start space-x-1">
              <svg className="w-3 h-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <span>{warning}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
