// components/PaperBox.jsx
import { Box } from "@mui/material";

/**Componente custom para mantener consistencia
 * entre las cajias
 */

const PaperBox = ({ children, ...props }) => {
  return (
    <Box
      mt={2} //espacio entre el componente de arriba
      width="100%" // siempre le mandamos 100% de ancho ya que definimos su
      //espacio en la grilla
      height="100%"
      p={3} //distancia entre bordes
      borderRadius={5} // que tan redondos son los bordes
      boxShadow={10} // pos de la sombra de la caja
      bgcolor="background.paper" //
      alignItems="center"
      justifyContent="center"
      {...props} // permite override de props si querés modificar algo puntual
    >
      {children}
    </Box>
  );
};

export default PaperBox;
