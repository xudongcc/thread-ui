"use client";

import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group";
import { useId } from "react";
import type {
  CheckboxGroupChangeEventDetails,
  CheckboxGroupProps as CheckboxGroupPrimitiveProps,
} from "@base-ui/react/checkbox-group";
import type { ComponentProps, ReactNode } from "react";

import { Checkbox } from "@/components/thread-ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/thread-ui/field";
import { mergeClassName } from "@/components/thread-ui/common";

export type CheckboxGroupOptionProps<Value extends string> = {
  label: ReactNode;
  description?: ReactNode;
  value: Value;
  disabled?: boolean;
};

export type CheckboxGroupParentProps = {
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
};

export type CheckboxGroupItemProps = ComponentProps<typeof Checkbox> & {
  children: ReactNode;
  description?: ReactNode;
};

type CheckboxGroupBaseProps<Value extends string> = Omit<
  CheckboxGroupPrimitiveProps,
  "allValues" | "children" | "defaultValue" | "onValueChange" | "value"
> & {
  name?: string;
  label?: ReactNode;
  description?: ReactNode;
  value?: Value[];
  defaultValue?: Value[];
  onValueChange?: (
    value: Value[],
    eventDetails: CheckboxGroupChangeEventDetails,
  ) => void;
};

export type CheckboxGroupProps<Value extends string> =
  CheckboxGroupBaseProps<Value> &
    (
      | {
          allValues?: never;
          children?: never;
          items: Array<CheckboxGroupOptionProps<Value>>;
          parent?: CheckboxGroupParentProps;
        }
      | {
          allValues?: Value[];
          children: ReactNode;
          items?: never;
          parent?: never;
        }
    );

export function CheckboxGroupItem({
  children,
  description,
  disabled,
  id: idProp,
  ...props
}: CheckboxGroupItemProps) {
  const generatedId = useId();
  const id = idProp ?? generatedId;

  return (
    <Field data-disabled={disabled} orientation="horizontal">
      <Checkbox disabled={disabled} id={id} {...props} />
      <FieldContent>
        <FieldLabel htmlFor={id}>{children}</FieldLabel>
        {description && <FieldDescription>{description}</FieldDescription>}
      </FieldContent>
    </Field>
  );
}

export function CheckboxGroup<Value extends string>({
  allValues,
  children,
  className,
  defaultValue,
  description,
  disabled,
  items = [],
  label,
  name,
  onValueChange,
  parent,
  value,
  ...props
}: CheckboxGroupProps<Value>) {
  const values = items.map((item) => item.value);

  return (
    <FieldSet className={typeof className === "string" ? className : undefined}>
      {label && <FieldLegend variant="label">{label}</FieldLegend>}
      {description && <FieldDescription>{description}</FieldDescription>}

      <CheckboxGroupPrimitive
        allValues={children !== undefined ? allValues : values}
        data-slot="checkbox-group"
        defaultValue={defaultValue}
        disabled={disabled}
        value={value}
        className={mergeClassName(
          "grid w-full gap-2",
          typeof className === "function" ? className : undefined,
        )}
        {...props}
        onValueChange={(nextValue, eventDetails) => {
          onValueChange?.(nextValue as Value[], eventDetails);
        }}
      >
        {children !== undefined ? (
          children
        ) : (
          <>
            {parent && (
              <CheckboxGroupItem
                parent
                description={parent.description}
                disabled={disabled || parent.disabled}
              >
                {parent.label}
              </CheckboxGroupItem>
            )}

            {items.map((item) => (
              <CheckboxGroupItem
                key={item.value}
                description={item.description}
                disabled={disabled || item.disabled}
                name={name}
                value={item.value}
              >
                {item.label}
              </CheckboxGroupItem>
            ))}
          </>
        )}
      </CheckboxGroupPrimitive>
    </FieldSet>
  );
}
