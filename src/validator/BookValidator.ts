import * as yup from "yup";
import { SHELF_IDS, getShelf } from "@/constants/shelves";

export const BookValidator = yup.object().shape({
  image: yup.string().required("Debes subir una imagen"),
  title: yup.string().required("Debes ingresar un título"),
  author: yup.string().required("Debes ingresar un autor"),
  publisher: yup.string().required("Debes ingresar una editorial"),
  pageCount: yup.string().required("Debes ingresar un número de páginas"),
  publicationYear: yup
    .string()
    .required("Debes ingresar un año de publicación"),
  location: yup
    .object()
    .shape({
      column: yup.number().min(0).optional(),
      row: yup.number().min(0).optional(),
      shelf: yup.string().oneOf(SHELF_IDS).required(),
    })
    .test(
      "within-shelf",
      "La ubicación seleccionada no existe en esta repisa",
      (location) => {
        if (!location) return true;
        const shelf = getShelf(location.shelf);
        const rowOk = location.row === undefined || location.row < shelf.rows;
        const colOk =
          location.column === undefined || location.column < shelf.columns;
        return rowOk && colOk;
      }
    ),
  type: yup.string().required("Debes ingresar un tipo de libro"),
  description: yup.string().required("Debes ingresar una descripción"),
  quantity: yup.number().required("Debes ingresar una cantidad"),
});
