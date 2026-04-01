import * as React from "react";
import OutlinedInput from "@mui/material/OutlinedInput";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import ListItemText from "@mui/material/ListItemText";
import Select from "@mui/material/Select";
import Checkbox from "@mui/material/Checkbox";
import Box from "@mui/material/Box";

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};

// cambiar para que use ids de molinos que tengan datos
const ids = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const IdCheckmark = ({ selectedIds, onIdsChange }) => {
  // Eliminamos el estado local personName ya que no es necesario
  const handleChange = (event) => {
    const { value } = event.target;
    const newIds =
      typeof value === "string"
        ? value.split(",").map(Number)
        : value.map(Number);
    onIdsChange(newIds);
  };

  return (
    <Box
      sx={{
        width: "100%",

        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <FormControl sx={{ m: 1, width: 300 }}>
        <InputLabel id="molinos-checkbox-label">Ids</InputLabel>
        <Select
          labelId="molinos-checkbox-label"
          id="molinos-checkbox-select"
          multiple
          value={selectedIds}
          onChange={handleChange}
          input={<OutlinedInput label="Molinos" />}
          renderValue={(selected) => selected.join(", ")}
          MenuProps={MenuProps}
        >
          {ids.map((id) => (
            <MenuItem key={id} value={id}>
              {/* Cambiamos personName por selectedIds */}
              <Checkbox checked={selectedIds.includes(id)} />
              <ListItemText primary={id} />
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
};

export default IdCheckmark;
