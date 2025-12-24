export interface PropSchema {
  [key: string]: {
    type: 'string' | 'number' | 'boolean' | 'object' | 'array' | 'any';
    required?: boolean;
    description?: string;
    enum?: string[];
    min?: number;
    max?: number;
  };
}

export interface ValidationError {
  prop: string;
  message: string;
}

// Prop schemas for each component type
export const COMPONENT_PROP_SCHEMAS: Record<string, PropSchema> = {
  Text: {
    text: {
      type: 'string',
      description: 'The text content to display. Can use bindings like ${data.title}'
    },
    style: {
      type: 'string',
      description: 'Text style: "title", "subtitle", or default (body)',
      enum: ['title', 'subtitle']
    }
  },
  Button: {
    text: {
      type: 'string',
      description: 'Button label text. Can use bindings like ${item.name}'
    }
  },
  TextField: {
    stateKey: {
      type: 'string',
      required: true,
      description: 'Required: The key to store the input value in state (e.g., "search", "email")'
    },
    placeholder: {
      type: 'string',
      description: 'Placeholder text shown when field is empty'
    }
  },
  Card: {
    // Card has no props, only children
  },
  Column: {
    // Column has no props, only children
  },
  Row: {
    // Row has no props, only children
  },
  LazyColumn: {
    items: {
      type: 'string',
      required: true,
      description: 'Required: Binding expression pointing to array data (e.g., "${data.meals}")'
    }
  },
  Spacer: {
    heightDp: {
      type: 'number',
      description: 'Height in density-independent pixels (default: 8)',
      min: 0
    }
  },
  Divider: {
    // Divider has no props
  },
  Image: {
    url: {
      type: 'string',
      description: 'Image URL. Can use bindings like ${item.imageUrl}. Alternative: use "src"'
    },
    src: {
      type: 'string',
      description: 'Image source URL (alternative to "url"). Can use bindings like ${item.imageUrl}'
    },
    heightDp: {
      type: 'number',
      description: 'Image height in density-independent pixels (default: 120)',
      min: 0
    },
    contentDescription: {
      type: 'string',
      description: 'Accessibility description for the image'
    }
  }
};

// Validate props against schema
export function validateProps(
  componentType: string,
  props: Record<string, any>
): ValidationError[] {
  const errors: ValidationError[] = [];
  const schema = COMPONENT_PROP_SCHEMAS[componentType];

  if (!schema) {
    // Unknown component type - allow any props but warn
    return [];
  }

  // Check required props
  for (const [propName, propDef] of Object.entries(schema)) {
    if (propDef.required && (props[propName] === undefined || props[propName] === null || props[propName] === '')) {
      errors.push({
        prop: propName,
        message: `Required prop "${propName}" is missing. ${propDef.description || ''}`
      });
    }
  }

  // Validate prop types and values
  for (const [propName, propValue] of Object.entries(props)) {
    const propDef = schema[propName];
    
    if (!propDef) {
      // Unknown prop for this component
      errors.push({
        prop: propName,
        message: `Unknown prop "${propName}" for component type "${componentType}". This prop will be ignored by the engine.`
      });
      continue;
    }

    // Skip validation if value is a binding expression (starts with ${)
    const valueStr = String(propValue);
    if (valueStr.startsWith('${') && valueStr.endsWith('}')) {
      continue; // Binding expressions are validated at runtime
    }

    // Type validation
    if (propDef.type !== 'any') {
      const actualType = Array.isArray(propValue) ? 'array' : typeof propValue;
      
      if (propDef.type === 'number' && actualType !== 'number') {
        const numValue = Number(propValue);
        if (isNaN(numValue)) {
          errors.push({
            prop: propName,
            message: `Prop "${propName}" must be a number, got: ${typeof propValue}`
          });
          continue;
        }
      } else if (propDef.type !== 'any' && actualType !== propDef.type) {
        errors.push({
          prop: propName,
          message: `Prop "${propName}" must be of type ${propDef.type}, got: ${actualType}`
        });
        continue;
      }
    }

    // Enum validation
    if (propDef.enum && !propDef.enum.includes(String(propValue))) {
      errors.push({
        prop: propName,
        message: `Prop "${propName}" must be one of: ${propDef.enum.join(', ')}`
      });
    }

    // Number range validation
    if (propDef.type === 'number' && typeof propValue === 'number') {
      if (propDef.min !== undefined && propValue < propDef.min) {
        errors.push({
          prop: propName,
          message: `Prop "${propName}" must be >= ${propDef.min}`
        });
      }
      if (propDef.max !== undefined && propValue > propDef.max) {
        errors.push({
          prop: propName,
          message: `Prop "${propName}" must be <= ${propDef.max}`
        });
      }
    }
  }

  return errors;
}

// Get prop descriptions for a component type
export function getPropDescriptions(componentType: string): PropSchema {
  return COMPONENT_PROP_SCHEMAS[componentType] || {};
}

// Get all valid prop names for a component
export function getValidPropNames(componentType: string): string[] {
  return Object.keys(COMPONENT_PROP_SCHEMAS[componentType] || {});
}


