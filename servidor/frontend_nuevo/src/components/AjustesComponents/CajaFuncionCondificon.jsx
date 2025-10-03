import { Box, TextField, IconButton } from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckCircleIcon from "@mui/icons-material/CheckCircle"; // verde sólido
import HighlightOffIcon from "@mui/icons-material/HighlightOff"; // X roja
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked"; // gris para sin validar
import { Tooltip } from "@mui/material";

import { useState } from "react";
import axios from "axios";

import { API_VALIDAR_AJUSTE } from "../../utils/ApiTypes";

const CajaFuncCond = ({ index, data, onChange, onRemove }) => {
  // estados para hacer los ticks
  const [validExpression, setValidExpression] = useState(null);
  const [validCondition, setValidCondition] = useState(null);

  // estados para los mensajes de error
  const [errorExpression, setErrorExpression] = useState("");
  const [errorCondition, setErrorCondition] = useState("");

  // handler para cambiar la funcion
  const handleChange = (field, value) => {
    onChange(index, { ...data, [field]: value });
    if (field === "expression") setValidExpression(null);
    if (field === "condition") setValidCondition(null);
  };

  // handle para validar si esta bien la expresion
  const handleValidar = async (field) => {
    // const URL_VALIDAR_AJUSTE =
    try {
      const valor = field === "expression" ? data.expression : data.condition;
      console.log("Cajita> Llamando a validar", valor);
      const res = await axios.get(API_VALIDAR_AJUSTE, {
        params: { expr_string: valor },
      });

      console.log(`Cajita> `, res);

      const esValido = res.data[0] === 0;

      if (field === "expression") {
        setValidExpression(esValido);
        setErrorExpression(res.data[1] || ""); // guardar mensaje
      } else {
        setValidCondition(esValido);
        setErrorCondition(res.data[1] || "");
      }
    } catch (err) {
      if (field === "expression") {
        setValidExpression(false);
        setErrorExpression(err.message);
      } else {
        setValidCondition(false);
        setErrorCondition(err.message);
      }
    }
  };

  return (
    <Box
      sx={{
        width: "100%",
        display: "flex",
        gap: 2,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Expression */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          flex: 1,
        }}
      >
        <TextField
          label="Expression"
          value={data.expression}
          onChange={(e) => handleChange("expression", e.target.value)}
          // size="small"
          fullWidth // ocupa todo el ancho del contenedor
        />
        <Tooltip title={errorExpression || "Sin mensaje"} arrow>
          <IconButton onClick={() => handleValidar("expression")}>
            {validExpression === true ? (
              <CheckCircleIcon color="success" />
            ) : validExpression === false ? (
              <HighlightOffIcon color="error" />
            ) : (
              <RadioButtonUncheckedIcon color="disabled" />
            )}
          </IconButton>
        </Tooltip>
      </Box>

      {/* Condition */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, flex: 1 }}>
        <TextField
          label="Condition"
          value={data.condition}
          onChange={(e) => handleChange("condition", e.target.value)}
          // size="small"
          fullWidth
        />
        <Tooltip title={errorCondition || "Sin mensaje"} arrow>
          <IconButton onClick={() => handleValidar("condition")}>
            {validCondition === true ? (
              <CheckCircleIcon color="success" />
            ) : validCondition === false ? (
              <HighlightOffIcon color="error" />
            ) : (
              <RadioButtonUncheckedIcon color="disabled" />
            )}
          </IconButton>
        </Tooltip>
      </Box>

      {/* Eliminar fila */}
      <IconButton onClick={() => onRemove(index)} color="error">
        <DeleteIcon />
      </IconButton>
    </Box>
  );
};

export default CajaFuncCond;
