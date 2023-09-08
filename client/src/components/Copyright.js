import { Grid } from '@mui/material';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';

export function Copyright(props) {
  return (
    <Grid container direction="column" gap={1}>
      <Grid item>
        <Typography variant="body2" color="text.secondary" align="center" {...props}>
          {"For use by" + " "}
          <Link color="inherit" href='https://matthewshouse.org.uk/safegaurding/'>
            Matthew's House Swansea
          </Link>
          {" " + "only." + " "}
          <Link color="inherit" href="https://matthewshouse.org.uk/privacy-notice/">
            Privacy Notice
          </Link>
        </Typography>
      </Grid>
      <Grid item>
        <Typography variant="body2" color="text.secondary" align="center" {...props}>
          {"Developed and managed by "}
          <Link color="inherit" href="https://github.com/jakecreely">
            Jake Creely
          </Link>
        </Typography>
      </Grid>
    </Grid>
  );
}