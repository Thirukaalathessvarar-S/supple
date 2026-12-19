// name@domain.tld , yup's own email check lets a@b through
export const emailPattern = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

// an indian mobile number : 10 digits , starting with 6 to 9
export const phonePattern = /^[6-9]\d{9}$/;

// a color input's value , #rrggbb
export const hexColor = /^#[0-9a-fA-F]{6}$/;
