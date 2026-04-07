from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from fastapi import HTTPException

# We will import Kit inside the method or use string reference to avoid circular imports if needed, 
# but models are usually fine.
# from app.models.kit import Kit # This might cause circular import if models import strategies.
# Let's assume models don't import strategies.

class BaseStrategy(ABC):
    """
    Abstract base class for manufacturer-specific strategies.
    """
    
    @abstractmethod
    def get_specific_fields(self, attributes: Dict[str, Any]) -> Dict[str, Any]:
        """
        Extract and process manufacturer-specific fields from the attributes JSON.
        """
        pass

    def validate(self, attributes: Dict[str, Any], db: Optional[Session] = None) -> None:
        """
        Validate the attributes.
        """
        pass


class BandaiStrategy(BaseStrategy):
    """
    Strategy for Bandai models.
    """
    
    def get_specific_fields(self, attributes: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "series": attributes.get("series", "Unknown"),
            "version": attributes.get("version", "1.0"),
            "release_type": attributes.get("release_type", "Regular") # 通贩/PB
        }

    def validate(self, attributes: Dict[str, Any], db: Optional[Session] = None) -> None:
        # Basic validation if needed
        pass


class MotorNuclearStrategy(BaseStrategy):
    """
    Strategy for Motor Nuclear models.
    """
    
    def get_specific_fields(self, attributes: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "alloy_content": attributes.get("alloy_content", "Unknown"), # Changed from alloy_ratio
            "special_effect": attributes.get("special_effect", "None")
        }


class OtherStrategy(BaseStrategy):
    """
    Strategy for Other Third Party Kits.
    """
    
    def get_specific_fields(self, attributes: Dict[str, Any]) -> Dict[str, Any]:
        return {
            "raw_data": attributes.get("raw_data")
        }

    def validate(self, attributes: Dict[str, Any], db: Optional[Session] = None) -> None:
        pass


class StrategyFactory:
    """
    Factory to create the appropriate strategy instance based on manufacturer type.
    """
    
    @staticmethod
    def get_strategy(manufacturer_type: str) -> BaseStrategy:
        strategies = {
            "BANDAI": BandaiStrategy(),
            "MOTOR_NUCLEAR": MotorNuclearStrategy(),
            "OTHER": OtherStrategy()
        }
        
        strategy = strategies.get(manufacturer_type)
        if not strategy:
            # Return a default strategy or raise error? 
            # For now, let's return a dummy strategy that just returns attributes as is
            # or raise an error.
            raise ValueError(f"Unknown manufacturer type: {manufacturer_type}")
            
        return strategy
