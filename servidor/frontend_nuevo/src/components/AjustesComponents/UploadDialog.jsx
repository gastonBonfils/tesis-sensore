import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  TextField,
  Box,
  Typography,
} from "@mui/material";

import { Checkbox, FormControlLabel, FormGroup } from "@mui/material";

import axios from "axios";
import { API_SUBIR_AJUSTES } from "../../utils/ApiTypes";

const AjustesDialog = ({ open, onClose, jsonData, todoFullValido }) => {
  const [sensorId, setSensorId] = useState("");

  const [checks, setChecks] = useState({
    termino1: false,
    termino2: false,
    termino3: false,
  });
  const todosAceptados = Object.values(checks).every(Boolean);

  const handleConfirm = () => {
    // Aquí podés usar jsonData para hacer tu request, por ej:
    console.log("Subiendo ajustes:", jsonData);

    if (!todoFullValido) {
      alert("Falta validar los inputs");
    }

    try {
      const response = axios.post(API_SUBIR_AJUSTES, {
        sensorId: sensorId,
        ajustes: jsonData,
        canal: "",
      });
      console.log("Ajustes subidos exitosamente:", response);
    } catch (error) {
      console.error("Error al subir los ajustes:", error);
      // Aquí podrías manejar el error, mostrar un mensaje al usuario, etc.
    }

    setChecks({
      termino1: false,
      termino2: false,
      termino3: false,
    });
    // Una vez que subiste los ajustes, podés hacer lo que necesites

    // luego cerrás el diálogo
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Confirmar subida</DialogTitle>
      <DialogContent>
        <DialogContentText>
          ¿Querés subir los ajustes? Esta acción no se puede deshacer.
        </DialogContentText>
        <DialogContentText>ID del sensor (obligatorio):</DialogContentText>
        <TextField
          autoFocus
          margin="dense"
          label="ID del sensor"
          type="text"
          fullWidth
          variant="outlined"
          value={sensorId}
          onChange={(e) => setSensorId(e.target.value)}
          required={true}
        />
        <FormGroup>
          <FormControlLabel
            control={
              <Checkbox
                checked={checks.termino1}
                onChange={(e) =>
                  setChecks((prev) => ({ ...prev, termino1: e.target.checked }))
                }
              />
            }
            label="Acepto que si escribo algo mal y es 100% mi responsabilidad"
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={checks.termino2}
                onChange={(e) =>
                  setChecks((prev) => ({ ...prev, termino2: e.target.checked }))
                }
              />
            }
            label="Acepto que existe un backup de los ajustes que estaban antes por caso que mande moco"
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={checks.termino3}
                onChange={(e) =>
                  setChecks((prev) => ({ ...prev, termino3: e.target.checked }))
                }
              />
            }
            label="Acepto asegurarme al 100% que puse bien el ID del sensor"
          />
        </FormGroup>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          color="primary"
          disabled={!todosAceptados || !sensorId.trim()}
        >
          Confirmar
        </Button>
      </DialogActions>
      <Box sx={{ width: "100%" }}>
        <Typography variant="h6" gutterBottom>
          Resultado formateado:
        </Typography>
        <pre>{JSON.stringify(jsonData, null, 2)}</pre>
      </Box>
    </Dialog>
  );
};

export default AjustesDialog;
