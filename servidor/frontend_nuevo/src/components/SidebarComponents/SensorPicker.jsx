import React from "react";
import {
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  ListItemIcon,
} from "@mui/material";
import CircleIcon from "@mui/icons-material/Circle";
import Button from '@mui/material/Button'
import { useNavigate } from "react-router-dom";

const molinos = [
  { id: 1, name: "Sensor 1", active: false },
  { id: 2, name: "Sensor 2", active: true },
  { id: 3, name: "Sensor 3", active: false },
];

const MolinoList = () => {
  const navigate = useNavigate();

  const handleClick = (id) => {
    navigate(`/sensor/${id}`);
  };

  const buttons = molinos.map((molino) => (
    <Button
      key={molino.id}
      onClick={() => handleClick(molino.id)}
      variant="contained"
      startIcon={<CircleIcon sx={{ color: molino.active ? "green" : "red" }} />}
      fullWidth
    >
      {molino.name}
    </Button>
  ));

  return (
    <List>
      {molinos.map((molino) => (
        <ListItem key={molino.id} disablePadding>
          <ListItemButton>
            {buttons.find((button) => button.key === molino.id.toString())}
          </ListItemButton>
        </ListItem>
      ))}
    </List>
  );
};

export default MolinoList;
