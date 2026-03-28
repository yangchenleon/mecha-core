import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ManufacturerType, BandaiAttributes, MotorAttributes } from "@/lib/types";

interface DynamicAttributeRendererProps {
  manufacturerType: ManufacturerType;
  attributes: unknown;
}

export function DynamicAttributeRenderer({ manufacturerType, attributes }: DynamicAttributeRendererProps) {
  if (!attributes) return null;

  const renderContent = () => {
    switch (manufacturerType) {
      case 'BANDAI': {
        const attrs = attributes as BandaiAttributes;
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Series</span>
              <span className="font-medium">{attrs.series || 'Unknown'}</span>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Version</span>
              <Badge variant="outline">{attrs.version || '1.0'}</Badge>
            </div>
            {attrs.skeleton_type && (
                <>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Skeleton</span>
                      <span className="font-medium">{attrs.skeleton_type}</span>
                    </div>
                </>
            )}
          </div>
        );
      }
      case 'MOTOR_NUCLEAR': {
        const attrs = attributes as MotorAttributes;
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Alloy Content</span>
              <Badge variant="secondary">{attrs.alloy_content || 'Unknown'}</Badge>
            </div>
          </div>
        );
      }
      default:
        return <div className="text-muted-foreground">No specific attributes</div>;
    }
  };

  return (
    <div className="border rounded-lg p-6 bg-card shadow-sm">
      <h3 className="font-semibold mb-4 text-lg border-l-4 border-primary pl-3">Specifications</h3>
      {renderContent()}
    </div>
  );
}
