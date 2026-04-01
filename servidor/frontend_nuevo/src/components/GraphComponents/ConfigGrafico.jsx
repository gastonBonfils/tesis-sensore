import BotonesHoras from "./ConfigComponents/BotonesHoras";
import SliderTTTB from "./ConfigComponents/SlidersEscalas";
import { Box, Paper, FormControlLabel, Switch } from "@mui/material";

/** componets/GraphComponets/ConfigGrafico.jsx
 * Este componete es el que se ve abajo a la izquierda
 * Contiene los "interactuables" de configuración de gráfico.
 * Eso incluye (Por ahora)
 * - Botones de seleccion de hora
 *  selected: horas seleccionadas
 *  onChange: funcion para el cambio de horas
 *  isLoadingAPI: funcion para saber cuando esta listo el boton
 *  > yo la verdad que esto me lo hizo chatgpt, capaz ta raro peor anda!!!
 *
 *
 * - Sliders de ajuste de escala
 * min/max setmin/max
 * Son las props que se "comparten" para el grafico
 *
 */

const ConfigGrafico = ({
  // botones
  selected,
  onChange,
  // onReady,
  isLoadingAPI,
  // sliders
  minTT,
  maxTT,
  setMinTT,
  setMaxTT,
  minTB,
  maxTB,
  setMinTB,
  setMaxTB,
  pisoDescargas,
  setPisoDescargas,

  //ajustes
  mostrarAjuste = false,
  usarAjuste,
  setUsarAjuste,
}) => {
  return (
    <Box>
      <Box display="flex" justifyContent="center" width="100%" mb={2}>
        <BotonesHoras
          selected={selected}
          onChange={onChange}
          // onReady={onReady}
          isLoadingAPI={isLoadingAPI}
        />
      </Box>

      <SliderTTTB
        minTT={minTT}
        maxTT={maxTT}
        setMinTT={setMinTT}
        setMaxTT={setMaxTT}
        minTB={minTB}
        maxTB={maxTB}
        setMinTB={setMinTB}
        setMaxTB={setMaxTB}
        // descargas
        pisoDescargas={pisoDescargas}
        setPisoDescargas={setPisoDescargas}
      />
      {mostrarAjuste ? (
        <FormControlLabel
          control={
            <Switch
              checked={usarAjuste}
              onChange={(e) => setUsarAjuste(e.target.checked)}
            />
          }
          label="¿Ajustar?"
        />
      ) : null}
    </Box>
  );
};

export default ConfigGrafico;
