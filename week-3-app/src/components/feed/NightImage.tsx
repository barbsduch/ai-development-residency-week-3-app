import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import MusicNote from "@mui/icons-material/MusicNoteOutlined";
import { stylesLabel } from "@/lib/nights/format";
import type { Night } from "@/lib/nights/types";
import { color } from "@/theme/tokens";

/**
 * The night's photo. No photos yet (image_url is always null), so it shows a calm
 * placeholder with the dance styles. Decorative: the same words are in the card text.
 */
export function NightImage({
  night,
  ratio = "16 / 10",
  rounded = true,
  maxHeight,
}: {
  night: Night;
  ratio?: string;
  rounded?: boolean;
  maxHeight?: number | Record<string, number>;
}) {
  return (
    <Box
      aria-hidden="true"
      sx={{
        position: "relative",
        aspectRatio: ratio,
        width: "100%",
        maxHeight,
        bgcolor: color.surface.strong,
        borderRadius: rounded ? "14px" : 0,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 0.5,
        color: color.text.muted,
      }}
    >
      {night.image_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={night.image_url} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        <>
          <MusicNote sx={{ fontSize: 40 }} />
          <Typography variant="body2" sx={{ color: color.text.muted, px: 2, textAlign: "center" }}>
            {stylesLabel(night)}
          </Typography>
        </>
      )}
    </Box>
  );
}
