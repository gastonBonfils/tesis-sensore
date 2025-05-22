
import Box from "@mui/material/Box";

import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import CssBaseline from "@mui/material/CssBaseline";
import useScrollTrigger from '@mui/material/useScrollTrigger';
import Slide from '@mui/material/Slide';
import { IconButton } from "@mui/material";
import HomeIcon from '@mui/icons-material/Home';

import { useNavigate } from "react-router-dom";


function HideOnScroll(props) {
  const { children, window } = props;
  // Note that you normally won't need to set the window ref as useScrollTrigger
  // will default to window.
  // This is only being set here because the demo is in an iframe.
  const trigger = useScrollTrigger({
    target: window ? window() : undefined,
  });

  return (
    <Slide appear={false} direction="down" in={!trigger}>
      {children ?? <div />}
    </Slide>
  );
}


export default function TopBar(props) {
  const navigate = useNavigate();
  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />
      <HideOnScroll {...props}>
        <AppBar position="fixed" >
          <Toolbar 
            sx={{
              display: "flex",
              justifyContent: "space-between",
              minHeight: "40px !important", // más finita
              // px: 22, // padding horizontal opcional
            }}>
              <IconButton
                size="large"
                edge="start"
                color="inherit"
                aria-label="home"
                sx={{ mr: 2 }}
                onClick={() => navigate("/")}
              >
                <HomeIcon />
              </IconButton>
          </Toolbar>
        </AppBar>
      </HideOnScroll>

    </Box>
  );
}
