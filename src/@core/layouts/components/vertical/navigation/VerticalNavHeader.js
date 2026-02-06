// ** Next Import
import Link from "next/link";

// ** MUI Imports
import IconButton from "@mui/material/IconButton";
import Box from "@mui/material/Box";
import { styled, useTheme } from "@mui/material/styles";
import Typography from "@mui/material/Typography";

// ** Custom Icon Import
import Icon from "../../../../../@core/components/icon";

// ** Configs
import themeConfig from "../../../../../configs/themeConfig";
import Image from "next/image";

const LOGOS = {
  smallLight: "/images/Logo-human.png",
  smallDark: "/images/Logo-human-blanco.png",
  fullLight: "/images/SGROC-Negro.png",
  fullDark: "/images/SGROC-Blanco.png",
};

// ** Styled Components
const MenuHeaderWrapper = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  paddingRight: theme.spacing(4.5),
  transition: "padding .25s ease-in-out",
  minHeight: theme.mixins.toolbar.minHeight,
}));

const LinkStyled = styled(Link)({
  display: "flex",
  alignItems: "center",
  textDecoration: "none",
});

const LogoWrapper = styled(Box)(({ theme }) => ({
  width: "100%",
  maxWidth: 170,
  display: "flex",
  justifyContent: "center",

  "& img": {
    width: "100%",
    height: "auto",
  },

  [theme.breakpoints.down("lg")]: {
    maxWidth: 160,
  },

  [theme.breakpoints.down("md")]: {
    maxWidth: 140,
  },

  [theme.breakpoints.down("sm")]: {
    maxWidth: 120,
  },
}));

const VerticalNavHeader = (props) => {
  // ** Props
  const {
    hidden,
    navHover,
    settings,
    saveSettings,
    collapsedNavWidth,
    toggleNavVisibility,
    navigationBorderWidth,
    menuLockedIcon: userMenuLockedIcon,
    navMenuBranding: userNavMenuBranding,
    menuUnlockedIcon: userMenuUnlockedIcon,
  } = props;

  // ** Hooks & Vars
  const theme = useTheme();
  const { navCollapsed } = settings;
  const menuCollapsedStyles =
    navCollapsed && !navHover ? { opacity: 0 } : { opacity: 1 };

  const menuHeaderPaddingLeft = () => {
    if (navCollapsed && !navHover) {
      if (userNavMenuBranding) {
        return 0;
      } else {
        return (collapsedNavWidth - navigationBorderWidth - 30) / 8;
      }
    } else {
      return 6;
    }
  };
  const MenuLockedIcon = () =>
    userMenuLockedIcon || <Icon icon="mdi:radiobox-marked" />;
  const MenuUnlockedIcon = () =>
    userMenuUnlockedIcon || <Icon icon="mdi:radiobox-blank" />;

  return (
    <MenuHeaderWrapper
      className="nav-header"
      sx={{ pl: menuHeaderPaddingLeft() }}
    >
      {userNavMenuBranding ? (
        userNavMenuBranding(props)
      ) : (
        <LinkStyled href="/" sx={{ py: 3 }}>
          {navCollapsed && !navHover ? (
            settings.mode === "dark" ? (
              <Box sx={{ width: "100%", display: "flex", justifyContent: "center" }}>
                <Image
                  src={LOGOS.smallDark}
                  alt="Logo"
                  width={30}
                  height={30}
                  priority
                />
              </Box>
            ) : (
              <Box sx={{ width: "100%", display: "flex", justifyContent: "center" }}>
                <Image
                  src={LOGOS.smallLight}
                  alt="Logo"
                  width={30}
                  height={30}
                  priority
                />
              </Box>
            )
          ) : settings.mode === "dark" ? (
            // <Box sx={{ width: "100%", display: "flex", justifyContent: "center" }}>
            <LogoWrapper>
              <Image
                src={LOGOS.fullDark}
                alt="Logo"
                width={175}
                height={45}
                priority
              />
            </LogoWrapper>
            // </Box>
          ) : (
            // <Box sx={{ width: "100%", display: "flex", justifyContent: "center" }}>
            <LogoWrapper>
              <Image
                src={LOGOS.fullLight}
                alt="Logo"
                width={175}
                height={45}
                priority
              />
            </LogoWrapper>
            // </Box>
          )}
        </LinkStyled>
      )}

      {hidden ? (
        <IconButton
          disableRipple
          disableFocusRipple
          onClick={toggleNavVisibility}
          sx={{ p: 0, backgroundColor: "transparent !important" }}
        >
          <Icon icon="mdi:close" fontSize={20} />
        </IconButton>
      ) : userMenuLockedIcon === null &&
        userMenuUnlockedIcon === null ? null : (
        <IconButton
          disableRipple
          disableFocusRipple
          onClick={() =>
            saveSettings({ ...settings, navCollapsed: !navCollapsed })
          }
          sx={{
            p: 0,
            color: "text.primary",
            backgroundColor: "transparent !important",
            "& svg": {
              fontSize: "1.25rem",
              ...menuCollapsedStyles,
              transition: "opacity .25s ease-in-out",
            },
          }}
        >
          {navCollapsed ? MenuUnlockedIcon() : MenuLockedIcon()}
        </IconButton>
      )}
    </MenuHeaderWrapper>
  );
};

export default VerticalNavHeader;
