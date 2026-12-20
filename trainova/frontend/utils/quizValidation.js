/**
 * Quiz Question JSON Validation Utilities
 * Validates JSON structure for importing quiz questions
 */

// Supported question types
export const QUESTION_TYPES = {
  MULTIPLE_CHOICE: 'multiple_choice',
  TRUE_FALSE: 'true_false',
  SHORT_ANSWER: 'short_answer'
};

// Validation schema for different question types
export const QUESTION_SCHEMAS = {
  [QUESTION_TYPES.MULTIPLE_CHOICE]: {
    required: ['question_text', 'options', 'correct_answer'],
    optional: ['explanation', 'points'],
    options: {
      min: 2,
      max: 6,
      required: ['text', 'is_correct']
    }
  },
  [QUESTION_TYPES.TRUE_FALSE]: {
    required: ['question_text', 'correct_answer'],
    optional: ['explanation', 'points'],
    correct_answer: {
      type: 'boolean'
    }
  },
  [QUESTION_TYPES.SHORT_ANSWER]: {
    required: ['question_text', 'correct_answer'],
    optional: ['explanation', 'points', 'acceptable_answers']
  }
};

/**
 * Validates a single question object
 * @param {Object} question - The question object to validate
 * @param {number} index - The index of the question (for error reporting)
 * @returns {Object} - { isValid: boolean, errors: string[], warnings: string[] }
 */
export function validateQuestion(question, index = 0) {
  const errors = [];
  const warnings = [];

  // Check if question is an object
  if (!question || typeof question !== 'object') {
    errors.push(`Question ${index + 1}: Must be an object`);
    return { isValid: false, errors, warnings };
  }

  // Check question type
  const questionType = question.question_type || QUESTION_TYPES.MULTIPLE_CHOICE;
  if (!Object.values(QUESTION_TYPES).includes(questionType)) {
    errors.push(`Question ${index + 1}: Invalid question_type. Must be one of: ${Object.values(QUESTION_TYPES).join(', ')}`);
  }

  const schema = QUESTION_SCHEMAS[questionType];

  // Validate required fields
  schema.required.forEach(field => {
    if (!question[field]) {
      errors.push(`Question ${index + 1}: Missing required field '${field}'`);
    }
  });

  // Validate question text
  if (question.question_text) {
    if (typeof question.question_text !== 'string') {
      errors.push(`Question ${index + 1}: question_text must be a string`);
    } else if (question.question_text.trim().length < 10) {
      warnings.push(`Question ${index + 1}: question_text is very short (less than 10 characters)`);
    } else if (question.question_text.trim().length > 1000) {
      warnings.push(`Question ${index + 1}: question_text is very long (more than 1000 characters)`);
    }
  }

  // Validate points
  if (question.points !== undefined) {
    if (typeof question.points !== 'number' || question.points < 1 || question.points > 10) {
      warnings.push(`Question ${index + 1}: points should be a number between 1 and 10`);
    }
  }

  // Type-specific validation
  switch (questionType) {
    case QUESTION_TYPES.MULTIPLE_CHOICE:
      validateMultipleChoice(question, index, errors, warnings);
      break;
    case QUESTION_TYPES.TRUE_FALSE:
      validateTrueFalse(question, index, errors, warnings);
      break;
    case QUESTION_TYPES.SHORT_ANSWER:
      validateShortAnswer(question, index, errors, warnings);
      break;
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Validates multiple choice question
 */
function validateMultipleChoice(question, index, errors, warnings) {
  // Validate options
  if (!Array.isArray(question.options)) {
    errors.push(`Question ${index + 1}: options must be an array`);
    return;
  }

  if (question.options.length < 2) {
    errors.push(`Question ${index + 1}: Must have at least 2 options`);
  } else if (question.options.length > 6) {
    warnings.push(`Question ${index + 1}: Has more than 6 options (${question.options.length})`);
  }

  // Validate each option
  let correctAnswers = 0;
  question.options.forEach((option, optionIndex) => {
    if (!option || typeof option !== 'object') {
      errors.push(`Question ${index + 1}, Option ${optionIndex + 1}: Must be an object`);
      return;
    }

    if (!option.text || typeof option.text !== 'string') {
      errors.push(`Question ${index + 1}, Option ${optionIndex + 1}: Missing or invalid 'text' field`);
    } else if (option.text.trim().length === 0) {
      errors.push(`Question ${index + 1}, Option ${optionIndex + 1}: Option text cannot be empty`);
    }

    if (option.is_correct === true) {
      correctAnswers++;
    }
  });

  // Check for correct answers
  if (correctAnswers === 0) {
    errors.push(`Question ${index + 1}: Must have at least one correct answer`);
  } else if (correctAnswers > 1) {
    warnings.push(`Question ${index + 1}: Has multiple correct answers (${correctAnswers})`);
  }

  // Validate correct_answer field (alternative format)
  if (question.correct_answer !== undefined) {
    if (typeof question.correct_answer !== 'string' && typeof question.correct_answer !== 'number') {
      errors.push(`Question ${index + 1}: correct_answer must be a string or number`);
    }
  }
}

/**
 * Validates true/false question
 */
function validateTrueFalse(question, index, errors, warnings) {
  if (question.correct_answer !== undefined) {
    if (typeof question.correct_answer !== 'boolean') {
      errors.push(`Question ${index + 1}: correct_answer must be a boolean (true/false)`);
    }
  }
}

/**
 * Validates short answer question
 */
function validateShortAnswer(question, index, errors, warnings) {
  if (question.correct_answer) {
    if (typeof question.correct_answer !== 'string') {
      errors.push(`Question ${index + 1}: correct_answer must be a string`);
    } else if (question.correct_answer.trim().length === 0) {
      errors.push(`Question ${index + 1}: correct_answer cannot be empty`);
    }
  }

  if (question.acceptable_answers && Array.isArray(question.acceptable_answers)) {
    if (question.acceptable_answers.length === 0) {
      warnings.push(`Question ${index + 1}: acceptable_answers array is empty`);
    }
  }
}

/**
 * Validates an array of questions
 * @param {Array} questions - Array of question objects
 * @returns {Object} - { isValid: boolean, errors: string[], warnings: string[], results: Array }
 */
export function validateQuestions(questions) {
  if (!Array.isArray(questions)) {
    return {
      isValid: false,
      errors: ['Questions must be provided as an array'],
      warnings: [],
      results: []
    };
  }

  if (questions.length === 0) {
    return {
      isValid: false,
      errors: ['No questions provided'],
      warnings: [],
      results: []
    };
  }

  if (questions.length > 50) {
    return {
      isValid: false,
      errors: ['Too many questions. Maximum 50 questions allowed per import'],
      warnings: [],
      results: []
    };
  }

  const results = questions.map((question, index) => validateQuestion(question, index));
  const allErrors = results.flatMap(result => result.errors);
  const allWarnings = results.flatMap(result => result.warnings);
  const validQuestions = results.filter(result => result.isValid).length;

  return {
    isValid: allErrors.length === 0,
    errors: allErrors,
    warnings: allWarnings,
    results,
    summary: {
      total: questions.length,
      valid: validQuestions,
      invalid: questions.length - validQuestions
    }
  };
}

/**
 * Normalizes a question object to match database schema
 * @param {Object} question - The question object to normalize
 * @returns {Object} - Normalized question object
 */
export function normalizeQuestion(question) {
  const normalized = {
    question_text: question.question_text?.trim() || '',
    question_type: question.question_type || QUESTION_TYPES.MULTIPLE_CHOICE,
    points: question.points || 1,
    explanation: question.explanation?.trim() || null,
    order_index: question.order_index || 0
  };

  // Handle options based on question type
  switch (normalized.question_type) {
    case QUESTION_TYPES.MULTIPLE_CHOICE:
      normalized.options = question.options || [];
      break;
    case QUESTION_TYPES.TRUE_FALSE:
      normalized.options = [
        { text: 'True', is_correct: question.correct_answer === true },
        { text: 'False', is_correct: question.correct_answer === false }
      ];
      break;
    case QUESTION_TYPES.SHORT_ANSWER:
      normalized.options = {
        correct_answer: question.correct_answer?.trim() || '',
        acceptable_answers: question.acceptable_answers || []
      };
      break;
  }

  return normalized;
}

/**
 * Sample JSON structure for reference
 */
export const SAMPLE_QUESTIONS = [
  {
    question_text: "What is the capital of France?",
    question_type: "multiple_choice",
    options: [
      { text: "London", is_correct: false },
      { text: "Berlin", is_correct: false },
      { text: "Paris", is_correct: true },
      { text: "Madrid", is_correct: false }
    ],
    explanation: "Paris has been the capital of France since the 12th century.",
    points: 1
  },
  {
    question_text: "JavaScript is a programming language.",
    question_type: "true_false",
    correct_answer: true,
    explanation: "JavaScript is indeed a programming language, primarily used for web development.",
    points: 1
  },
  {
    question_text: "What does HTML stand for?",
    question_type: "short_answer",
    correct_answer: "HyperText Markup Language",
    acceptable_answers: ["HyperText Markup Language", "Hyper Text Markup Language"],
    explanation: "HTML stands for HyperText Markup Language.",
    points: 2
  }
];
