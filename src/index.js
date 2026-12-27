import dotenv from "dotenv"
import app from "./app.js";
import notFound from "./middlewares/notFound.js";

dotenv.config();

const port = process.env.PORT;

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});