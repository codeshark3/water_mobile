import * as React from "react";
import { Pressable, Text, View } from "react-native";
import { cn } from "~/lib/utils";

interface TabsProps {
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

interface TabsListProps {
  children: React.ReactNode;
  className?: string;
}

interface TabsTriggerProps {
  value: string;
  children: React.ReactNode;
  className?: string;
  onPress?: () => void;
  isSelected?: boolean;
}

interface TabsContentProps {
  value: string;
  children: React.ReactNode;
  className?: string;
  isSelected?: boolean;
}

const TabsContext = React.createContext<{
  value: string;
  onValueChange: (value: string) => void;
} | null>(null);

const Tabs = React.forwardRef<View, TabsProps>(
  ({ defaultValue, value, onValueChange, children, className }, ref) => {
    const [internalValue, setInternalValue] = React.useState(defaultValue || "");
    const currentValue = value !== undefined ? value : internalValue;
    const handleValueChange = onValueChange || setInternalValue;

    return (
      <TabsContext.Provider value={{ value: currentValue, onValueChange: handleValueChange }}>
        <View ref={ref} className={cn("w-full", className)}>
          {children}
        </View>
      </TabsContext.Provider>
    );
  }
);
Tabs.displayName = "Tabs";

const TabsList = React.forwardRef<View, TabsListProps>(
  ({ children, className }, ref) => (
    <View
      ref={ref}
      className={cn(
        "inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground",
        className
      )}
    >
      {children}
    </View>
  )
);
TabsList.displayName = "TabsList";

const TabsTrigger = React.forwardRef<React.ElementRef<typeof Pressable>, TabsTriggerProps>(
  ({ value, children, className, onPress, isSelected }, ref) => {
    const context = React.useContext(TabsContext);
    const selected = isSelected !== undefined ? isSelected : context?.value === value;
    
    const handlePress = () => {
      if (onPress) {
        onPress();
      } else if (context) {
        context.onValueChange(value);
      }
    };

    return (
      <Pressable
        ref={ref}
        onPress={handlePress}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
          selected
            ? "bg-background text-foreground shadow-sm"
            : "hover:bg-background/50 hover:text-foreground",
          className
        )}
      >
        {typeof children === 'string' ? (
          <Text className={cn(
            "text-sm font-medium",
            selected ? "text-foreground" : "text-muted-foreground"
          )}>
            {children}
          </Text>
        ) : (
          children
        )}
      </Pressable>
    );
  }
);
TabsTrigger.displayName = "TabsTrigger";

const TabsContent = React.forwardRef<View, TabsContentProps>(
  ({ value, children, className, isSelected }, ref) => {
    const context = React.useContext(TabsContext);
    const selected = isSelected !== undefined ? isSelected : context?.value === value;

    if (!selected) return null;

    return (
      <View
        ref={ref}
        className={cn(
          "mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          className
        )}
      >
        {children}
      </View>
    );
  }
);
TabsContent.displayName = "TabsContent";

export { Tabs, TabsList, TabsTrigger, TabsContent };
export type { TabsProps, TabsListProps, TabsTriggerProps, TabsContentProps }; 