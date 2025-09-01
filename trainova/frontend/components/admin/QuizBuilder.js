import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';

export default function QuizBuilder({ quiz = null, onSave, onCancel }) {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    title: quiz?.title || '',
    description: quiz?.description || '',
    category: quiz?.category || '',
    level: quiz?.level || '',
    time_limit: quiz?.time_limit || null,
    passing_score: quiz?.passing_score || 70,
    is_active: quiz?.is_active ?? true,
    questions: quiz?.questions || []
  });

  const [currentQuestion, setCurrentQuestion] = useState({
    question_text: '',
    question_type: 'multiple_choice',
    options: [
      { text: '', is_correct: false },
      { text: '', is_correct: false },
      { text: '', is_correct: false },
      { text: '', is_correct: false }
    ],
    explanation: '',
    points: 1,
    order_index: 0
  });

  const [editingQuestionIndex, setEditingQuestionIndex] = useState(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  // Update form data when categories are loaded and we're editing a quiz
  useEffect(() => {
    if (categories.length > 0 && quiz && quiz.category) {
      // Find the category by name and set the ID
      const categoryObj = categories.find(cat => cat.name === quiz.category);
      if (categoryObj) {
        setFormData(prev => ({ ...prev, category: categoryObj.id }));
      }
    }
  }, [categories, quiz]);

  // Initialize form data when editing a quiz
  useEffect(() => {
    if (quiz) {
      console.log('QuizBuilder: Initializing with quiz data:', quiz);
      console.log('QuizBuilder: Questions data:', quiz.questions);
      setFormData({
        title: quiz.title || '',
        description: quiz.description || '',
        category: quiz.category || '',
        level: quiz.level || '',
        time_limit: quiz.time_limit || null,
        passing_score: quiz.passing_score || 70,
        is_active: quiz.is_active ?? true,
        questions: quiz.questions || []
      });
    }
  }, [quiz]);

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/categories?type=quiz`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleQuestionChange = (field, value) => {
    setCurrentQuestion(prev => ({ ...prev, [field]: value }));
  };

  const handleOptionChange = (index, field, value) => {
    setCurrentQuestion(prev => ({
      ...prev,
      options: prev.options.map((option, i) => 
        i === index ? { ...option, [field]: value } : option
      )
    }));
  };

  const handleCorrectAnswerChange = (index) => {
    setCurrentQuestion(prev => ({
      ...prev,
      options: prev.options.map((option, i) => ({
        ...option,
        is_correct: i === index
      }))
    }));
  };

  const addOption = () => {
    setCurrentQuestion(prev => ({
      ...prev,
      options: [...prev.options, { text: '', is_correct: false }]
    }));
  };

  const removeOption = (index) => {
    setCurrentQuestion(prev => ({
      ...prev,
      options: prev.options.filter((_, i) => i !== index)
    }));
  };

  const addQuestion = () => {
    if (!currentQuestion.question_text.trim()) {
      alert('Please enter a question text');
      return;
    }

    if (currentQuestion.question_type === 'multiple_choice' && 
        currentQuestion.options.filter(opt => opt.text.trim()).length < 2) {
      alert('Please add at least 2 options');
      return;
    }

    if (currentQuestion.question_type === 'multiple_choice' && 
        !currentQuestion.options.some(opt => opt.is_correct)) {
      alert('Please select a correct answer');
      return;
    }

    const newQuestion = {
      ...currentQuestion,
      order_index: formData.questions.length
    };

    setFormData(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion]
    }));

    // Reset current question
    setCurrentQuestion({
      question_text: '',
      question_type: 'multiple_choice',
      options: [
        { text: '', is_correct: false },
        { text: '', is_correct: false },
        { text: '', is_correct: false },
        { text: '', is_correct: false }
      ],
      explanation: '',
      points: 1,
      order_index: 0
    });
  };

  const editQuestion = (index) => {
    setCurrentQuestion(formData.questions[index]);
    setEditingQuestionIndex(index);
  };

  const updateQuestion = () => {
    if (!currentQuestion.question_text.trim()) {
      alert('Please enter a question text');
      return;
    }

    setFormData(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) => 
        i === editingQuestionIndex ? currentQuestion : q
      )
    }));

    setEditingQuestionIndex(null);
    setCurrentQuestion({
      question_text: '',
      question_type: 'multiple_choice',
      options: [
        { text: '', is_correct: false },
        { text: '', is_correct: false },
        { text: '', is_correct: false },
        { text: '', is_correct: false }
      ],
      explanation: '',
      points: 1,
      order_index: 0
    });
  };

  const removeQuestion = (index) => {
    setFormData(prev => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index)
    }));
  };

  const moveQuestion = (index, direction) => {
    const newQuestions = [...formData.questions];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (newIndex >= 0 && newIndex < newQuestions.length) {
      [newQuestions[index], newQuestions[newIndex]] = [newQuestions[newIndex], newQuestions[index]];
      setFormData(prev => ({ ...prev, questions: newQuestions }));
    }
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      alert('Please enter a quiz title');
      return;
    }

    if (!formData.category) {
      alert('Please select a category');
      return;
    }

    if (formData.questions.length === 0) {
      alert('Please add at least one question');
      return;
    }

    setLoading(true);
    try {
      const url = quiz 
        ? `${process.env.NEXT_PUBLIC_API_URL}/api/admin/quizzes/${quiz.id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/api/admin/quizzes`;
      
      const method = quiz ? 'PUT' : 'POST';
      
      // Find the category name from the selected category ID
      const selectedCategory = categories.find(cat => cat.id === formData.category);
      const categoryName = selectedCategory ? selectedCategory.name : formData.category;

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          category: categoryName,
          total_questions: formData.questions.length
        })
      });

      if (response.ok) {
        const data = await response.json();
        onSave(data.quiz || data);
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to save quiz');
      }
    } catch (error) {
      console.error('Error saving quiz:', error);
      alert('Failed to save quiz');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {quiz ? 'Edit Quiz' : 'Create New Quiz'}
        </h2>
        <div className="flex space-x-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Quiz'}
          </button>
        </div>
      </div>

      {/* Quiz Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Quiz Title *</label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => handleInputChange('title', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter quiz title"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
          <select
            value={formData.category}
            onChange={(e) => handleInputChange('category', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Category</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Level</label>
          <select
            value={formData.level}
            onChange={(e) => handleInputChange('level', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Level</option>
            <option value="JHS">Junior High School</option>
            <option value="SHS">Senior High School</option>
            <option value="Nursing">Nursing Training</option>
            <option value="College">College of Education</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Time Limit (minutes)</label>
          <input
            type="number"
            value={formData.time_limit || ''}
            onChange={(e) => handleInputChange('time_limit', e.target.value ? parseInt(e.target.value) : null)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Leave empty for no limit"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Passing Score (%) *</label>
          <input
            type="number"
            value={formData.passing_score}
            onChange={(e) => handleInputChange('passing_score', parseInt(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            min="1"
            max="100"
          />
        </div>
        <div className="flex items-center">
          <input
            type="checkbox"
            id="is_active"
            checked={formData.is_active}
            onChange={(e) => handleInputChange('is_active', e.target.checked)}
            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
          />
          <label htmlFor="is_active" className="ml-2 text-sm text-gray-700">
            Active Quiz
          </label>
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
        <textarea
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter quiz description"
        />
      </div>

      {/* Questions Section */}
      <div className="border-t pt-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Questions ({formData.questions.length})</h3>

        {/* Add New Question */}
        <div className="bg-gray-50 p-6 rounded-lg mb-6">
          <h4 className="text-md font-medium text-gray-900 mb-4">
            {editingQuestionIndex !== null ? 'Edit Question' : 'Add New Question'}
          </h4>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Question Text *</label>
              <textarea
                value={currentQuestion.question_text}
                onChange={(e) => handleQuestionChange('question_text', e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your question"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Question Type</label>
                <select
                  value={currentQuestion.question_type}
                  onChange={(e) => handleQuestionChange('question_type', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="multiple_choice">Multiple Choice</option>
                  <option value="true_false">True/False</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Points</label>
                <input
                  type="number"
                  value={currentQuestion.points}
                  onChange={(e) => handleQuestionChange('points', parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="1"
                />
              </div>
            </div>

            {currentQuestion.question_type === 'multiple_choice' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Options *</label>
                <div className="space-y-2">
                  {currentQuestion.options.map((option, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <input
                        type="radio"
                        name="correct_answer"
                        checked={option.is_correct}
                        onChange={() => handleCorrectAnswerChange(index)}
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <input
                        type="text"
                        value={option.text}
                        onChange={(e) => handleOptionChange(index, 'text', e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder={`Option ${index + 1}`}
                      />
                      {currentQuestion.options.length > 2 && (
                        <button
                          onClick={() => removeOption(index)}
                          className="px-2 py-2 text-red-600 hover:text-red-800"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    onClick={addOption}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    + Add Option
                  </button>
                </div>
              </div>
            )}

            {currentQuestion.question_type === 'true_false' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Correct Answer *</label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="true_false_answer"
                      checked={currentQuestion.options[0]?.is_correct}
                      onChange={() => handleCorrectAnswerChange(0)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2">True</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="true_false_answer"
                      checked={currentQuestion.options[1]?.is_correct}
                      onChange={() => handleCorrectAnswerChange(1)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2">False</span>
                  </label>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Explanation (Optional)</label>
              <textarea
                value={currentQuestion.explanation}
                onChange={(e) => handleQuestionChange('explanation', e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Explain the correct answer"
              />
            </div>

            <div className="flex space-x-3">
              {editingQuestionIndex !== null ? (
                <>
                  <button
                    onClick={updateQuestion}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Update Question
                  </button>
                  <button
                    onClick={() => {
                      setEditingQuestionIndex(null);
                      setCurrentQuestion({
                        question_text: '',
                        question_type: 'multiple_choice',
                        options: [
                          { text: '', is_correct: false },
                          { text: '', is_correct: false },
                          { text: '', is_correct: false },
                          { text: '', is_correct: false }
                        ],
                        explanation: '',
                        points: 1,
                        order_index: 0
                      });
                    }}
                    className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Cancel Edit
                  </button>
                </>
              ) : (
                <button
                  onClick={addQuestion}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  Add Question
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Questions List */}
        {formData.questions.length > 0 && (
          <div className="space-y-4">
            {formData.questions.map((question, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <h5 className="font-medium text-gray-900">
                      Question {index + 1}: {question.question_text || question.text || 'No question text'}
                    </h5>
                    <p className="text-sm text-gray-600 mt-1">
                      Type: {(question.question_type || question.type || 'multiple_choice').replace('_', ' ').toUpperCase()} | 
                      Points: {question.points || 1}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => moveQuestion(index, 'up')}
                      disabled={index === 0}
                      className="text-gray-600 hover:text-gray-800 disabled:opacity-50"
                    >
                      ↑
                    </button>
                    <button
                      onClick={() => moveQuestion(index, 'down')}
                      disabled={index === formData.questions.length - 1}
                      className="text-gray-600 hover:text-gray-800 disabled:opacity-50"
                    >
                      ↓
                    </button>
                    <button
                      onClick={() => editQuestion(index)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => removeQuestion(index)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                  </div>
                </div>
                
                {(question.question_type === 'multiple_choice' || question.type === 'multiple_choice') && question.options && (
                  <div className="ml-4">
                    {question.options.map((option, optIndex) => (
                      <div key={optIndex} className="flex items-center space-x-2 text-sm">
                        <span className={option.is_correct ? 'text-green-600 font-medium' : 'text-gray-600'}>
                          {option.is_correct ? '✓' : '○'} {option.text || option.option_text || 'No option text'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {(question.explanation || question.explanation_text) && (
                  <div className="mt-2 ml-4 text-sm text-gray-600">
                    <strong>Explanation:</strong> {question.explanation || question.explanation_text}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
