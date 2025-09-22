"""
Model Configuration value object.

This module contains the ModelConfig value object which represents
validated AI model configuration parameters in our domain.
"""
from typing import Dict, Any, Optional, List
from enum import Enum


class ConfigValidationMode(Enum):
    """Enumeration of configuration validation modes."""
    STRICT = "strict"      # All parameters must be valid
    LENIENT = "lenient"    # Invalid parameters are ignored
    PERMISSIVE = "permissive"  # All parameters are accepted


class ModelConfig:
    """
    Model Configuration value object representing validated AI model parameters.

    This value object ensures that model configurations are valid and
    contain appropriate parameters for different AI providers.
    """

    # Standard parameter ranges and defaults
    PARAMETER_RANGES = {
        "temperature": (0.0, 2.0),
        "top_p": (0.0, 1.0),
        "top_k": (1, 100),
        "frequency_penalty": (-2.0, 2.0),
        "presence_penalty": (-2.0, 2.0),
        "max_tokens": (1, 100_000),
        "repetition_penalty": (0.1, 2.0),
        "seed": (0, 2**32 - 1),
    }

    DEFAULT_VALUES = {
        "temperature": 0.7,
        "top_p": 0.9,
        "top_k": 50,
        "frequency_penalty": 0.0,
        "presence_penalty": 0.0,
        "max_tokens": 4096,
        "repetition_penalty": 1.0,
    }

    # Provider-specific parameter mappings
    PROVIDER_PARAMETERS = {
        "openai": {
            "required": [],
            "optional": ["temperature", "top_p", "frequency_penalty", "presence_penalty",
                        "max_tokens", "seed", "stop", "logit_bias"],
            "aliases": {}
        },
        "anthropic": {
            "required": [],
            "optional": ["temperature", "top_p", "top_k", "max_tokens", "stop_sequences"],
            "aliases": {"stop": "stop_sequences"}
        },
        "huggingface": {
            "required": [],
            "optional": ["temperature", "top_p", "top_k", "repetition_penalty",
                        "max_tokens", "do_sample", "num_beams"],
            "aliases": {}
        }
    }

    def __init__(
        self,
        parameters: Dict[str, Any],
        provider: str = "openai",
        validation_mode: ConfigValidationMode = ConfigValidationMode.STRICT,
        allow_custom_parameters: bool = False,
    ) -> None:
        """
        Initialize a ModelConfig value object.

        Args:
            parameters: Configuration parameters
            provider: AI provider name (openai, anthropic, huggingface)
            validation_mode: How strictly to validate parameters
            allow_custom_parameters: Whether to allow non-standard parameters

        Raises:
            ValueError: If configuration is invalid in strict mode
        """
        self._provider = self._validate_provider(provider)
        self._validation_mode = validation_mode
        self._allow_custom = allow_custom_parameters
        self._parameters = self._validate_and_normalize_parameters(parameters)

    @property
    def parameters(self) -> Dict[str, Any]:
        """Get the configuration parameters."""
        return self._parameters.copy()

    @property
    def provider(self) -> str:
        """Get the provider name."""
        return self._provider

    @property
    def validation_mode(self) -> ConfigValidationMode:
        """Get the validation mode."""
        return self._validation_mode

    @property
    def temperature(self) -> Optional[float]:
        """Get temperature parameter."""
        return self._parameters.get("temperature")

    @property
    def max_tokens(self) -> Optional[int]:
        """Get max tokens parameter."""
        return self._parameters.get("max_tokens")

    @property
    def top_p(self) -> Optional[float]:
        """Get top_p parameter."""
        return self._parameters.get("top_p")

    @property
    def top_k(self) -> Optional[int]:
        """Get top_k parameter."""
        return self._parameters.get("top_k")

    def get_parameter(self, name: str, default: Any = None) -> Any:
        """
        Get a specific parameter value.

        Args:
            name: Parameter name
            default: Default value if parameter not found

        Returns:
            Parameter value or default
        """
        return self._parameters.get(name, default)

    def has_parameter(self, name: str) -> bool:
        """
        Check if a parameter exists.

        Args:
            name: Parameter name

        Returns:
            True if parameter exists, False otherwise
        """
        return name in self._parameters

    def with_parameter(self, name: str, value: Any) -> "ModelConfig":
        """
        Create a new ModelConfig with an additional parameter.

        Args:
            name: Parameter name
            value: Parameter value

        Returns:
            New ModelConfig instance with the parameter added

        Raises:
            ValueError: If parameter is invalid in strict mode
        """
        new_params = self._parameters.copy()
        new_params[name] = value

        return ModelConfig(
            parameters=new_params,
            provider=self._provider,
            validation_mode=self._validation_mode,
            allow_custom_parameters=self._allow_custom,
        )

    def with_parameters(self, **kwargs: Any) -> "ModelConfig":
        """
        Create a new ModelConfig with multiple additional parameters.

        Args:
            **kwargs: Parameters to add

        Returns:
            New ModelConfig instance with parameters added
        """
        new_params = self._parameters.copy()
        new_params.update(kwargs)

        return ModelConfig(
            parameters=new_params,
            provider=self._provider,
            validation_mode=self._validation_mode,
            allow_custom_parameters=self._allow_custom,
        )

    def for_provider(self, provider: str) -> "ModelConfig":
        """
        Create a new ModelConfig adapted for a different provider.

        Args:
            provider: Target provider name

        Returns:
            New ModelConfig instance adapted for the provider
        """
        adapted_params = self._adapt_parameters_for_provider(self._parameters, provider)

        return ModelConfig(
            parameters=adapted_params,
            provider=provider,
            validation_mode=self._validation_mode,
            allow_custom_parameters=self._allow_custom,
        )

    def get_provider_parameters(self) -> Dict[str, Any]:
        """
        Get parameters formatted for the specific provider.

        Returns:
            Provider-specific parameter dictionary
        """
        return self._adapt_parameters_for_provider(self._parameters, self._provider)

    def is_valid_for_provider(self, provider: str) -> bool:
        """
        Check if this configuration is valid for a specific provider.

        Args:
            provider: Provider to check against

        Returns:
            True if valid, False otherwise
        """
        try:
            self._validate_parameters_for_provider(self._parameters, provider)
            return True
        except ValueError:
            return False

    def merge_with_defaults(self) -> "ModelConfig":
        """
        Create a new ModelConfig with default values for missing parameters.

        Returns:
            New ModelConfig instance with defaults applied
        """
        merged_params = self.DEFAULT_VALUES.copy()
        merged_params.update(self._parameters)

        return ModelConfig(
            parameters=merged_params,
            provider=self._provider,
            validation_mode=self._validation_mode,
            allow_custom_parameters=self._allow_custom,
        )

    def get_summary(self) -> Dict[str, Any]:
        """
        Get a summary of the configuration.

        Returns:
            Configuration summary
        """
        return {
            "provider": self._provider,
            "parameter_count": len(self._parameters),
            "validation_mode": self._validation_mode.value,
            "has_temperature": "temperature" in self._parameters,
            "has_max_tokens": "max_tokens" in self._parameters,
            "custom_parameters": self._allow_custom,
        }

    def _validate_provider(self, provider: str) -> str:
        """
        Validate provider name.

        Args:
            provider: Provider to validate

        Returns:
            Validated provider name

        Raises:
            ValueError: If provider is unsupported
        """
        provider = provider.lower().strip()

        if provider not in self.PROVIDER_PARAMETERS:
            supported = ", ".join(self.PROVIDER_PARAMETERS.keys())
            raise ValueError(f"Unsupported provider '{provider}'. Supported: {supported}")

        return provider

    def _validate_and_normalize_parameters(self, parameters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Validate and normalize configuration parameters.

        Args:
            parameters: Raw parameters

        Returns:
            Validated and normalized parameters

        Raises:
            ValueError: If parameters are invalid in strict mode
        """
        if not isinstance(parameters, dict):
            raise ValueError("Parameters must be a dictionary")

        normalized = {}

        for key, value in parameters.items():
            try:
                normalized_key, normalized_value = self._validate_parameter(key, value)
                normalized[normalized_key] = normalized_value
            except ValueError as e:
                if self._validation_mode == ConfigValidationMode.STRICT:
                    raise ValueError(f"Invalid parameter '{key}': {e}") from e
                elif self._validation_mode == ConfigValidationMode.LENIENT:
                    continue  # Skip invalid parameters
                else:  # PERMISSIVE
                    normalized[key] = value

        return normalized

    def _validate_parameter(self, name: str, value: Any) -> tuple[str, Any]:
        """
        Validate a single parameter.

        Args:
            name: Parameter name
            value: Parameter value

        Returns:
            Tuple of (normalized_name, normalized_value)

        Raises:
            ValueError: If parameter is invalid
        """
        name = name.lower().strip()

        # Check if it's a known parameter
        if name in self.PARAMETER_RANGES:
            min_val, max_val = self.PARAMETER_RANGES[name]

            if isinstance(value, (int, float)):
                if not (min_val <= value <= max_val):
                    raise ValueError(f"Value {value} out of range [{min_val}, {max_val}]")
            else:
                raise ValueError(f"Expected numeric value, got {type(value).__name__}")

            return name, value

        # Check if it's a provider-specific parameter
        provider_info = self.PROVIDER_PARAMETERS[self._provider]
        if name in provider_info["required"] or name in provider_info["optional"]:
            return name, value

        # Check if custom parameters are allowed
        if not self._allow_custom:
            raise ValueError(f"Unknown parameter '{name}' for provider '{self._provider}'")

        return name, value

    def _adapt_parameters_for_provider(self, parameters: Dict[str, Any], provider: str) -> Dict[str, Any]:
        """
        Adapt parameters for a specific provider.

        Args:
            parameters: Parameters to adapt
            provider: Target provider

        Returns:
            Adapted parameters
        """
        if provider not in self.PROVIDER_PARAMETERS:
            return parameters.copy()

        provider_info = self.PROVIDER_PARAMETERS[provider]
        adapted = {}

        for key, value in parameters.items():
            # Apply aliases
            if key in provider_info["aliases"]:
                adapted_key = provider_info["aliases"][key]
            else:
                adapted_key = key

            # Only include parameters supported by the provider
            all_supported = provider_info["required"] + provider_info["optional"]
            if adapted_key in all_supported or self._allow_custom:
                adapted[adapted_key] = value

        return adapted

    def _validate_parameters_for_provider(self, parameters: Dict[str, Any], provider: str) -> None:
        """
        Validate parameters for a specific provider.

        Args:
            parameters: Parameters to validate
            provider: Provider to validate against

        Raises:
            ValueError: If parameters are invalid for the provider
        """
        if provider not in self.PROVIDER_PARAMETERS:
            raise ValueError(f"Unsupported provider: {provider}")

        provider_info = self.PROVIDER_PARAMETERS[provider]

        # Check required parameters
        for required_param in provider_info["required"]:
            if required_param not in parameters:
                raise ValueError(f"Missing required parameter '{required_param}' for {provider}")

        # Check unsupported parameters
        if not self._allow_custom:
            all_supported = provider_info["required"] + provider_info["optional"]
            for param in parameters:
                if param not in all_supported:
                    raise ValueError(f"Parameter '{param}' not supported by {provider}")

    def __str__(self) -> str:
        """String representation of the configuration."""
        param_count = len(self._parameters)
        return f"ModelConfig({self._provider}, {param_count} params)"

    def __repr__(self) -> str:
        """Detailed string representation."""
        return f"ModelConfig(provider='{self._provider}', parameters={self._parameters})"

    def __eq__(self, other: object) -> bool:
        """Check equality with another ModelConfig."""
        if not isinstance(other, ModelConfig):
            return NotImplemented

        return (
            self._provider == other._provider
            and self._parameters == other._parameters
        )

    def __hash__(self) -> int:
        """Hash based on provider and parameters."""
        # Convert dict to sorted tuple for hashing
        params_tuple = tuple(sorted(self._parameters.items()))
        return hash((self._provider, params_tuple))