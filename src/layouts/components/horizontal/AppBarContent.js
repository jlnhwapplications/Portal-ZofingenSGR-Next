// ** MUI Imports
import Box from '@mui/material/Box'
// ** Icon Imports
import Icon from "../../../@core/components/icon/index";

// ** Components
import ModeToggler from '../../../@core/layouts/components/shared-components/ModeToggler'
import UserDropdown from '../../../@core/layouts/components/shared-components/UserDropdown'
import NotificationDropdown from '@/@core/layouts/components/shared-components/NotificationDropdown'
import { useDispatch } from 'react-redux'
import { IconButton, Tooltip } from '@mui/material'

const AppBarContent = props => {
  // ** Props
  const { settings, saveSettings } = props
  const dispatch = useDispatch();

  const handleRestartTour = () => {
    dispatch(startTourManual());
  };



  return (
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      <ModeToggler settings={settings} saveSettings={saveSettings} />
      <NotificationDropdown settings={settings} notifications={[]} />
            {/* Botón para ver de nuevo el tour */}
      {/* <Tooltip title="Ver guía interactiva">
        <IconButton onClick={handleRestartTour} sx={{ mr: 1 }}>
          <Icon icon="mdi:help-circle-outline" />
        </IconButton>
      </Tooltip> */}
      <UserDropdown settings={settings} />
    </Box>
  )
}

export default AppBarContent
