"use client"

import * as React from "react"
import * as LabelPrimitive from "@radix-ui/react-label"
import { Slot } from "@radix-ui/react-slot"
import {
  Controller,
  ControllerProps,
  FieldPath,
  FieldValues,
  FormProvider,
  useFormContext,
} from "react-hook-form"

import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"

const Form = FormProvider

type FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
> = {
  name: TName
}

const FormFieldContext = React.createContext<FormFieldContextValue>(
  {} as FormFieldContextValue
)

const FormField = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
>(props: ControllerProps<TFieldValues, TName>) => {
  // Extract name from props - handle both 'name' and legacy 'fullName' props
  // This handles compatibility with old code that might pass 'fullName'
  const rawName = (props as any).name ?? (props as any).fullName
  
  // Ensure name is defined and valid before using it
  if (rawName === undefined || rawName === null || rawName === '') {
    if (process.env.NODE_ENV === 'development') {
      console.error("FormField: name prop is required", { 
        name: rawName,
        hasName: 'name' in (props as any),
        hasFullName: 'fullName' in (props as any),
        propsKeys: Object.keys(props as any)
      })
    }
    return null
  }

  // Validate that name is a valid string or valid field path
  // FieldPath can be a string or a nested path like "user.name"
  let fieldName: string
  try {
    fieldName = String(rawName)
    // Additional validation: ensure it's not just whitespace
    if (fieldName.trim().length === 0) {
      if (process.env.NODE_ENV === 'development') {
        console.error("FormField: name cannot be empty or whitespace only", { rawName, fieldName })
      }
      return null
    }
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error("FormField: name must be convertible to string", { rawName, error })
    }
    return null
  }

  // Ensure we have a valid name before creating context
  const validName = rawName as TName

  // Create a clean props object without fullName and name (we'll pass name explicitly)
  // This prevents passing invalid props to Controller
  const { fullName: _fullName, name: _name, ...cleanProps } = props as any

  // Double-check: ensure validName is still valid before rendering
  if (!validName || (typeof validName === 'string' && validName.length === 0)) {
    if (process.env.NODE_ENV === 'development') {
      console.error("FormField: validName is invalid after validation", { validName, rawName })
    }
    return null
  }

  // Final safety check: ensure validName can be converted to string safely
  // This is critical - react-hook-form does substring on the name internally
  let finalName: TName
  try {
    const testString = String(validName)
    if (!testString || testString.trim().length === 0) {
      if (process.env.NODE_ENV === 'development') {
        console.error("FormField: final name validation failed - empty or whitespace", { validName, testString })
      }
      return null
    }
    // Additional check: ensure it's not just special characters that might cause issues
    if (testString.includes('\x00') || testString.includes('\r') || testString.includes('\n')) {
      if (process.env.NODE_ENV === 'development') {
        console.error("FormField: name contains invalid characters", { validName, testString })
      }
      return null
    }
    finalName = validName
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error("FormField: error converting final name to string", { validName, error })
    }
    return null
  }

  // Last check: ensure finalName is definitely not undefined/null
  if (finalName === undefined || finalName === null) {
    if (process.env.NODE_ENV === 'development') {
      console.error("FormField: finalName is still undefined/null after all checks", { validName, finalName, rawName })
    }
    return null
  }

  // Render Controller only if we have a valid name
  // ABSOLUTE FINAL CHECK: Ensure finalName is definitely valid before rendering
  const safeName = String(finalName).trim()
  if (!safeName || safeName.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      console.error("FormField: safeName validation failed at final step", { finalName, safeName })
    }
    return null
  }

  // Ensure finalName matches safeName (for type safety)
  const guaranteedValidName = finalName as TName

  return (
    <FormFieldContext.Provider value={{ name: guaranteedValidName }}>
      <Controller 
        name={guaranteedValidName} 
        {...(cleanProps as Omit<ControllerProps<TFieldValues, TName>, 'name'>)} 
      />
    </FormFieldContext.Provider>
  )
}

const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext)
  const itemContext = React.useContext(FormItemContext)
  const { getFieldState, formState } = useFormContext()

  // Validate that fieldContext has a name
  if (!fieldContext || !fieldContext.name) {
    throw new Error("useFormField should be used within <FormField>")
  }

  // Validate that itemContext has an id
  if (!itemContext || !itemContext.id) {
    throw new Error("useFormField should be used within <FormItem>")
  }

  // Ensure name is a valid string before using it
  const fieldName = fieldContext.name as string
  if (typeof fieldName !== 'string' || fieldName.length === 0) {
    throw new Error("FormField name must be a valid non-empty string")
  }

  // Safely get field state
  let fieldState
  try {
    fieldState = getFieldState(fieldContext.name, formState)
  } catch (error) {
    // If getFieldState fails, return empty state
    console.error("Error getting field state:", error)
    fieldState = {
      invalid: false,
      isDirty: false,
      isTouched: false,
      error: undefined,
    }
  }

  const { id } = itemContext

  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    ...fieldState,
  }
}

type FormItemContextValue = {
  id: string
}

const FormItemContext = React.createContext<FormItemContextValue>(
  {} as FormItemContextValue
)

const FormItem = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const id = React.useId()

  return (
    <FormItemContext.Provider value={{ id }}>
      <div ref={ref} className={cn("space-y-2", className)} {...props} />
    </FormItemContext.Provider>
  )
})
FormItem.displayName = "FormItem"

const FormLabel = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(({ className, ...props }, ref) => {
  const { error, formItemId } = useFormField()

  return (
    <Label
      ref={ref}
      className={cn(error && "text-destructive", className)}
      htmlFor={formItemId}
      {...props}
    />
  )
})
FormLabel.displayName = "FormLabel"

const FormControl = React.forwardRef<
  React.ElementRef<typeof Slot>,
  React.ComponentPropsWithoutRef<typeof Slot>
>(({ ...props }, ref) => {
  const { error, formItemId, formDescriptionId, formMessageId } = useFormField()

  return (
    <Slot
      ref={ref}
      id={formItemId}
      aria-describedby={
        !error
          ? `${formDescriptionId}`
          : `${formDescriptionId} ${formMessageId}`
      }
      aria-invalid={!!error}
      {...props}
    />
  )
})
FormControl.displayName = "FormControl"

const FormDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => {
  const { formDescriptionId } = useFormField()

  return (
    <p
      ref={ref}
      id={formDescriptionId}
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
})
FormDescription.displayName = "FormDescription"

const FormMessage = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, children, ...props }, ref) => {
  const { error, formMessageId } = useFormField()
  const body = error ? String(error?.message) : children

  if (!body) {
    return null
  }

  return (
    <p
      ref={ref}
      id={formMessageId}
      className={cn("text-sm font-medium text-destructive", className)}
      {...props}
    >
      {body}
    </p>
  )
})
FormMessage.displayName = "FormMessage"

export {
  useFormField,
  Form,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
}


