import { useState } from "react";
import { z } from "zod/v4";

// Validates a form's named fields with a zod schema on submit, then re-validates
// on every keystroke once errors are showing. Focuses the first invalid field.
export function useZodForm(schema, onValid) {
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = (form) => {
    const result = schema.safeParse(Object.fromEntries(new FormData(form)));
    setErrors(result.success ? {} : z.flattenError(result.error).fieldErrors);
    return result;
  };

  return {
    errors,
    submitting,
    async onSubmit(event) {
      event.preventDefault();
      const form = event.currentTarget;
      const result = validate(form);
      if (!result.success) {
        const invalid = Object.keys(z.flattenError(result.error).fieldErrors);
        Array.from(form.elements)
          .find((el) => invalid.includes(el.getAttribute("name")))
          ?.focus();
        return;
      }
      setSubmitting(true);
      try {
        await onValid(result.data);
      } finally {
        setSubmitting(false);
      }
    },
    onInput(event) {
      if (Object.keys(errors).length > 0) validate(event.currentTarget);
    },
  };
}
