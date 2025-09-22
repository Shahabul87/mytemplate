"""
AI Prompt value object.

This module contains the AIPrompt value object which represents a validated
AI prompt with context and metadata in our domain.
"""
import re
from datetime import datetime
from enum import Enum
from typing import Dict, List, Optional, Any


class PromptType(Enum):
    """Enumeration of prompt types."""
    CONVERSATION = "conversation"
    COMPLETION = "completion"
    SYSTEM = "system"
    INSTRUCTION = "instruction"
    QUESTION = "question"
    CODE_GENERATION = "code_generation"
    ANALYSIS = "analysis"
    CREATIVE = "creative"


class PromptPriority(Enum):
    """Enumeration of prompt processing priorities."""
    LOW = "low"
    NORMAL = "normal"
    HIGH = "high"
    URGENT = "urgent"


class AIPrompt:
    """
    AI Prompt value object representing a validated AI prompt.

    This value object ensures that AI prompts are properly formatted,
    contain necessary context, and include appropriate metadata for processing.
    """

    # Content validation patterns
    UNSAFE_PATTERNS = [
        r"(?i)\b(hack|exploit|malware|virus)\b",
        r"(?i)\b(password|credential|secret)\s*[:=]",
        r"(?i)\b(kill|destroy|harm)\b.*\b(system|server|database)\b",
    ]

    def __init__(
        self,
        content: str,
        prompt_type: PromptType = PromptType.CONVERSATION,
        priority: PromptPriority = PromptPriority.NORMAL,
        context: Optional[Dict[str, Any]] = None,
        system_instructions: Optional[str] = None,
        max_tokens: Optional[int] = None,
        temperature: Optional[float] = None,
        metadata: Optional[Dict[str, Any]] = None,
    ) -> None:
        """
        Initialize an AIPrompt value object.

        Args:
            content: The main prompt content
            prompt_type: Type of prompt for processing context
            priority: Processing priority level
            context: Additional context for the prompt
            system_instructions: System-level instructions
            max_tokens: Maximum tokens for response generation
            temperature: Creativity/randomness parameter (0.0-2.0)
            metadata: Additional metadata

        Raises:
            ValueError: If prompt parameters are invalid
        """
        self._content = self._validate_content(content)
        self._type = prompt_type
        self._priority = priority
        self._context = context or {}
        self._system_instructions = system_instructions
        self._max_tokens = self._validate_max_tokens(max_tokens) if max_tokens else None
        self._temperature = self._validate_temperature(temperature) if temperature is not None else None
        self._metadata = metadata or {}
        self._created_at = datetime.utcnow()

        # Validate the complete prompt
        self._validate_safety()

    @property
    def content(self) -> str:
        """Get the prompt content."""
        return self._content

    @property
    def type(self) -> PromptType:
        """Get the prompt type."""
        return self._type

    @property
    def priority(self) -> PromptPriority:
        """Get the prompt priority."""
        return self._priority

    @property
    def context(self) -> Dict[str, Any]:
        """Get the prompt context."""
        return self._context.copy()

    @property
    def system_instructions(self) -> Optional[str]:
        """Get system instructions."""
        return self._system_instructions

    @property
    def max_tokens(self) -> Optional[int]:
        """Get maximum tokens limit."""
        return self._max_tokens

    @property
    def temperature(self) -> Optional[float]:
        """Get temperature parameter."""
        return self._temperature

    @property
    def metadata(self) -> Dict[str, Any]:
        """Get prompt metadata."""
        return self._metadata.copy()

    @property
    def created_at(self) -> datetime:
        """Get creation timestamp."""
        return self._created_at

    @property
    def estimated_tokens(self) -> int:
        """
        Estimate the number of tokens in the prompt.

        Returns:
            Rough estimate of token count (1 token H 4 characters)
        """
        total_content = self._content
        if self._system_instructions:
            total_content += f" {self._system_instructions}"

        # Simple token estimation: ~4 characters per token
        return max(1, len(total_content) // 4)

    @property
    def word_count(self) -> int:
        """Get the word count of the prompt content."""
        return len(self._content.split())

    @property
    def character_count(self) -> int:
        """Get the character count of the prompt content."""
        return len(self._content)

    def is_question(self) -> bool:
        """Check if the prompt appears to be a question."""
        question_indicators = ["?", "what", "how", "why", "when", "where", "who", "which"]
        content_lower = self._content.lower()
        return any(indicator in content_lower for indicator in question_indicators)

    def is_code_related(self) -> bool:
        """Check if the prompt is related to code generation or programming."""
        code_indicators = [
            "code", "function", "class", "method", "algorithm", "programming",
            "script", "debug", "compile", "syntax", "variable", "loop", "if",
            "else", "import", "return", "def", "var", "let", "const"
        ]
        content_lower = self._content.lower()
        return any(indicator in content_lower for indicator in code_indicators)

    def requires_context(self) -> bool:
        """Check if the prompt likely requires conversation context."""
        context_indicators = ["this", "that", "it", "they", "previous", "above", "earlier"]
        content_lower = self._content.lower()
        return any(indicator in content_lower for indicator in context_indicators)

    def get_full_prompt(self) -> str:
        """
        Get the complete prompt including system instructions.

        Returns:
            Full prompt text for AI processing
        """
        parts = []

        if self._system_instructions:
            parts.append(f"System: {self._system_instructions}")

        parts.append(f"User: {self._content}")

        return "\n\n".join(parts)

    def get_processing_parameters(self) -> Dict[str, Any]:
        """
        Get parameters for AI model processing.

        Returns:
            Dictionary of processing parameters
        """
        params = {
            "type": self._type.value,
            "priority": self._priority.value,
            "estimated_tokens": self.estimated_tokens,
        }

        if self._max_tokens:
            params["max_tokens"] = self._max_tokens

        if self._temperature is not None:
            params["temperature"] = self._temperature

        return params

    def add_context(self, key: str, value: Any) -> "AIPrompt":
        """
        Create a new AIPrompt with additional context.

        Args:
            key: Context key
            value: Context value

        Returns:
            New AIPrompt instance with added context
        """
        new_context = self._context.copy()
        new_context[key] = value

        return AIPrompt(
            content=self._content,
            prompt_type=self._type,
            priority=self._priority,
            context=new_context,
            system_instructions=self._system_instructions,
            max_tokens=self._max_tokens,
            temperature=self._temperature,
            metadata=self._metadata.copy(),
        )

    def with_system_instructions(self, instructions: str) -> "AIPrompt":
        """
        Create a new AIPrompt with system instructions.

        Args:
            instructions: System instructions to add

        Returns:
            New AIPrompt instance with system instructions
        """
        return AIPrompt(
            content=self._content,
            prompt_type=self._type,
            priority=self._priority,
            context=self._context.copy(),
            system_instructions=instructions,
            max_tokens=self._max_tokens,
            temperature=self._temperature,
            metadata=self._metadata.copy(),
        )

    def _validate_content(self, content: str) -> str:
        """
        Validate prompt content.

        Args:
            content: Content to validate

        Returns:
            Validated content

        Raises:
            ValueError: If content is invalid
        """
        if not content or not content.strip():
            raise ValueError("Prompt content cannot be empty")

        content = content.strip()

        if len(content) < 3:
            raise ValueError("Prompt content too short (minimum 3 characters)")

        if len(content) > 50_000:  # Reasonable limit for prompts
            raise ValueError("Prompt content exceeds maximum length (50,000 characters)")

        return content

    def _validate_max_tokens(self, max_tokens: int) -> int:
        """
        Validate max tokens parameter.

        Args:
            max_tokens: Maximum tokens to validate

        Returns:
            Validated max tokens

        Raises:
            ValueError: If max_tokens is invalid
        """
        if max_tokens <= 0:
            raise ValueError("Max tokens must be greater than 0")

        if max_tokens > 100_000:  # Reasonable upper limit
            raise ValueError("Max tokens exceeds reasonable limit")

        return max_tokens

    def _validate_temperature(self, temperature: float) -> float:
        """
        Validate temperature parameter.

        Args:
            temperature: Temperature to validate

        Returns:
            Validated temperature

        Raises:
            ValueError: If temperature is invalid
        """
        if temperature < 0.0 or temperature > 2.0:
            raise ValueError("Temperature must be between 0.0 and 2.0")

        return temperature

    def _validate_safety(self) -> None:
        """
        Validate prompt for safety concerns.

        Raises:
            ValueError: If prompt contains potentially unsafe content
        """
        content_lower = self._content.lower()

        for pattern in self.UNSAFE_PATTERNS:
            if re.search(pattern, content_lower):
                raise ValueError("Prompt contains potentially unsafe content")

        # Check for excessive repetition (potential abuse)
        words = content_lower.split()
        if len(words) > 10:
            unique_words = set(words)
            repetition_ratio = len(words) / len(unique_words)
            if repetition_ratio > 5:  # Same word repeated too many times
                raise ValueError("Prompt contains excessive repetition")

    def __str__(self) -> str:
        """String representation of the prompt."""
        preview = self._content[:100] + "..." if len(self._content) > 100 else self._content
        return f"AIPrompt({self._type.value}): {preview}"

    def __repr__(self) -> str:
        """Detailed string representation."""
        return (
            f"AIPrompt(type={self._type.value}, priority={self._priority.value}, "
            f"tokens~{self.estimated_tokens}, chars={self.character_count})"
        )

    def __eq__(self, other: object) -> bool:
        """Check equality with another AIPrompt."""
        if not isinstance(other, AIPrompt):
            return NotImplemented

        return (
            self._content == other._content
            and self._type == other._type
            and self._system_instructions == other._system_instructions
        )

    def __hash__(self) -> int:
        """Hash based on prompt content and type."""
        return hash((self._content, self._type, self._system_instructions))