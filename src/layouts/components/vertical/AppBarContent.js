// ** MUI Imports
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";

// ** Icon Imports
import Icon from "../../../@core/components/icon/index";

// ** Components
import ModeToggler from "../../../@core/layouts/components/shared-components/ModeToggler";
import UserDropdown from "../../../@core/layouts/components/shared-components/UserDropdown";
import NotificationDropdown from "@/@core/layouts/components/shared-components/NotificationDropdown";
import { Tooltip } from "@mui/material";
import { useDispatch } from "react-redux";
import { startTourManual } from "@/redux/tourOnboarding";

const AppBarContent = (props) => {
  // ** Props
  const { hidden, settings, saveSettings, toggleNavVisibility } = props;

  const dispatch = useDispatch();

  const handleRestartTour = () => {
    dispatch(startTourManual());
  };

  return (
    <Box
      sx={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <Box
        className="actions-left"
        sx={{ mr: 2, display: "flex", alignItems: "center" }}
      >
        {hidden ? (
          <IconButton
            color="inherit"
            sx={{ ml: -2.75 }}
            onClick={toggleNavVisibility}
          >
            <Icon icon="mdi:menu" />
          </IconButton>
        ) : null}

        <ModeToggler settings={settings} saveSettings={saveSettings} />
      </Box>
      {/* <Box>
        <Tooltip title="Ver guía interactiva">
          <IconButton onClick={handleRestartTour} sx={{ mr: 1 }}>
            <Icon icon="mdi:help-circle-outline" />
          </IconButton>
        </Tooltip>
      </Box> */}
      <Box
        className="actions-right"
        sx={{ display: "flex", alignItems: "center" }}
      >
        <NotificationDropdown settings={settings} notifications={[]} />
        <UserDropdown settings={settings} />
      </Box>
    </Box>
  );
};

export default AppBarContent;
