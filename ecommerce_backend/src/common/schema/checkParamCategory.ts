import * as yup from 'yup'

// a category is found by its name , so the name is letters and spaces only (it ends up in the shop url)
export const categoryNamePattern = /^[a-zA-Z ]+$/;

export const categorySchema = yup.string().trim().required().max(50).matches(categoryNamePattern, 'Category must contain only letters and spaces');
