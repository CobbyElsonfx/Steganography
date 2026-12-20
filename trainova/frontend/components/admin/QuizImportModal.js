import React, { useState, useRef } from 'react';
import Modal from '../ui/Modal';
import LoadingButton from '../ui/LoadingButton';
import QuestionPreview from './QuestionPreview';
import ImportProgress from './ImportProgress';
import { validateQuestions, SAMPLE_QUESTIONS } from '../../utils/quizValidation';
import { useAuth } from '../../contexts/AuthContext';

/**
 * QuizImportModal Component
 * Modal for importing quiz questions from JSON
 */
export default function QuizImportModal({ 
  isOpen, 
  onClose, 
  quizId, 
  quizTitle,
  onImportComplete,
  className = ""
}) {
  const { session } = useAuth();
  const [step, setStep] = useState('input'); // 'input', 'preview', 'importing', 'completed'
  const [jsonInput, setJsonInput] = useState('');
  const [questions, setQuestions] = useState([]);
  const [validation, setValidation] = useState(null);
  const [importProgress, setImportProgress] = useState({
    currentStep: 0,
    totalSteps: 0,
    currentQuestion: 0,
    totalQuestions: 0,
    status: 'idle',
    error: null
  });
  const [isLoading, setIsLoading] = useState(false);
  const textareaRef = useRef(null);

  // Reset modal state when opened/closed
  React.useEffect(() => {
    if (isOpen) {
      setStep('input');
      setJsonInput('');
      setQuestions([]);
      setValidation(null);
      setImportProgress({
        currentStep: 0,
        totalSteps: 0,
        currentQuestion: 0,
        totalQuestions: 0,
        status: 'idle',
        error: null
      });
    }
  }, [isOpen]);

  // Auto-focus textarea when modal opens
  React.useEffect(() => {
    if (isOpen && textareaRef.current) {
      setTimeout(() => textareaRef.current.focus(), 100);
    }
  }, [isOpen]);

  const handleJsonInputChange = (e) => {
    setJsonInput(e.target.value);
  };

  const handleLoadSample = () => {
    setJsonInput(JSON.stringify(SAMPLE_QUESTIONS, null, 2));
  };

  const handleValidateAndPreview = () => {
    try {
      setIsLoading(true);
      
      // Parse JSON
      const parsedQuestions = JSON.parse(jsonInput);
      
      // Validate questions
      const validationResult = validateQuestions(parsedQuestions);
      setValidation(validationResult);
      setQuestions(parsedQuestions);
      
      if (validationResult.isValid) {
        setStep('preview');
      } else {
        // Stay on input step but show validation errors
        setStep('input');
      }
    } catch (error) {
      setValidation({
        isValid: false,
        errors: [`Invalid JSON format: ${error.message}`],
        warnings: [],
        results: []
      });
      setStep('input');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImportQuestions = async () => {
    if (!validation?.isValid || questions.length === 0) return;

    setStep('importing');
    setImportProgress({
      currentStep: 0,
      totalSteps: 3,
      currentQuestion: 0,
      totalQuestions: questions.length,
      status: 'validating',
      error: null
    });

    try {
      // Step 1: Validate (already done, but show progress)
      setImportProgress(prev => ({ ...prev, currentStep: 1, status: 'validating' }));
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate validation time

      // Step 2: Import questions
      setImportProgress(prev => ({ ...prev, currentStep: 2, status: 'importing' }));
      
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/admin/quizzes/${quizId}/questions/bulk`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session?.access_token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ questions })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to import questions');
      }

      const result = await response.json();

      // Step 3: Complete
      setImportProgress(prev => ({ 
        ...prev, 
        currentStep: 3, 
        status: 'completed',
        currentQuestion: questions.length
      }));

      // Call completion callback
      if (onImportComplete) {
        onImportComplete(result);
      }

      // Auto-close after success
      setTimeout(() => {
        onClose();
      }, 2000);

    } catch (error) {
      setImportProgress(prev => ({ 
        ...prev, 
        status: 'error',
        error: error.message
      }));
    }
  };

  const handleCancelImport = () => {
    setStep('input');
    setImportProgress({
      currentStep: 0,
      totalSteps: 0,
      currentQuestion: 0,
      totalQuestions: 0,
      status: 'idle',
      error: null
    });
  };

  const handleClose = () => {
    if (step === 'importing') return; // Prevent closing during import
    onClose();
  };

  const renderInputStep = () => (
    <div className="space-y-4">
      {/* Header */}
      <div className="text-center">
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Import Questions to "{quizTitle}"
        </h3>
        <p className="text-sm text-gray-600">
          Paste your JSON-formatted quiz questions below. Use the sample format as a reference.
        </p>
      </div>

      {/* JSON Input */}
      <div>
        <label htmlFor="json-input" className="block text-sm font-medium text-gray-700 mb-2">
          JSON Questions
        </label>
        <textarea
          ref={textareaRef}
          id="json-input"
          rows={12}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
          placeholder="Paste your JSON questions here..."
          value={jsonInput}
          onChange={handleJsonInputChange}
        />
        <div className="mt-2 flex justify-between items-center">
          <button
            type="button"
            onClick={handleLoadSample}
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            Load Sample Format
          </button>
          <span className="text-xs text-gray-500">
            {jsonInput.length} characters
          </span>
        </div>
      </div>

      {/* Validation Errors */}
      {validation && !validation.isValid && (
        <div className="bg-red-50 border border-red-200 rounded-md p-3">
          <h4 className="text-sm font-medium text-red-800 mb-2">Validation Errors:</h4>
          <ul className="text-sm text-red-700 space-y-1">
            {validation.errors.map((error, index) => (
              <li key={index} className="flex items-start space-x-1">
                <span className="text-red-500 mt-0.5">•</span>
                <span>{error}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Validation Warnings */}
      {validation && validation.warnings.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
          <h4 className="text-sm font-medium text-yellow-800 mb-2">Warnings:</h4>
          <ul className="text-sm text-yellow-700 space-y-1">
            {validation.warnings.map((warning, index) => (
              <li key={index} className="flex items-start space-x-1">
                <span className="text-yellow-500 mt-0.5">•</span>
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Validation Summary */}
      {validation && (
        <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
          <h4 className="text-sm font-medium text-gray-800 mb-2">Validation Summary:</h4>
          <div className="text-sm text-gray-700">
            <p>Total Questions: {validation.summary?.total || 0}</p>
            <p className={validation.isValid ? 'text-green-600' : 'text-red-600'}>
              Valid: {validation.summary?.valid || 0}
            </p>
            <p className="text-red-600">
              Invalid: {validation.summary?.invalid || 0}
            </p>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex justify-end space-x-3">
        <button
          type="button"
          onClick={handleClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Cancel
        </button>
        <LoadingButton
          onClick={handleValidateAndPreview}
          loading={isLoading}
          loadingText="Validating..."
          disabled={!jsonInput.trim()}
          variant="primary"
          size="md"
        >
          Validate & Preview
        </LoadingButton>
      </div>
    </div>
  );

  const renderPreviewStep = () => (
    <div className="space-y-4">
      {/* Header */}
      <div className="text-center">
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Preview Questions ({questions.length} total)
        </h3>
        <p className="text-sm text-gray-600">
          Review the questions below before importing them to the quiz.
        </p>
      </div>

      {/* Questions Preview */}
      <div className="max-h-96 overflow-y-auto space-y-3 border border-gray-200 rounded-md p-3">
        {questions.map((question, index) => (
          <QuestionPreview
            key={index}
            question={question}
            index={index}
            showValidation={true}
            validation={validation?.results?.[index]}
          />
        ))}
      </div>

      {/* Actions */}
      <div className="flex justify-between">
        <button
          type="button"
          onClick={() => setStep('input')}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Back to Edit
        </button>
        <div className="flex space-x-3">
          <button
            type="button"
            onClick={handleClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Cancel
          </button>
          <LoadingButton
            onClick={handleImportQuestions}
            variant="primary"
            size="md"
          >
            Import {questions.length} Questions
          </LoadingButton>
        </div>
      </div>
    </div>
  );

  const renderImportingStep = () => (
    <div className="space-y-4">
      <ImportProgress
        isVisible={true}
        currentStep={importProgress.currentStep}
        totalSteps={importProgress.totalSteps}
        currentQuestion={importProgress.currentQuestion}
        totalQuestions={importProgress.totalQuestions}
        status={importProgress.status}
        error={importProgress.error}
        onCancel={handleCancelImport}
      />
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Import Quiz Questions"
      size="lg"
      className={className}
    >
      {step === 'input' && renderInputStep()}
      {step === 'preview' && renderPreviewStep()}
      {step === 'importing' && renderImportingStep()}
    </Modal>
  );
}
