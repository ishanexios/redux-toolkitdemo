import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

const storedUser = localStorage.getItem("user");
const storedToken = localStorage.getItem("token");

const initialState = {
  user: storedUser ? JSON.parse(storedUser) : null,
  token: storedToken || null,
  loading: false,
  error: null,
};

// REGISTER
export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (userdata, thunkAPI) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      localStorage.setItem("registeredUser", JSON.stringify(userdata));

      return userdata;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.message);
    }
  },
);

// LOGIN
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (userdata: any, thunkAPI) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const storedUser = localStorage.getItem("registeredUser");

      if (!storedUser) {
        return thunkAPI.rejectWithValue("Please register first");
      }

      const parsedUser = JSON.parse(storedUser);

      if (
        userdata.email === parsedUser.email &&
        userdata.password === parsedUser.password
      ) {
        return {
          user: {
            name: parsedUser.name,
            email: parsedUser.email,
          },
          token: "abcd1234",
        };
      } else {
        return thunkAPI.rejectWithValue("Invalid email or password");
      }
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.message);
    }
  },
);

export const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;

      localStorage.removeItem("user");
      localStorage.removeItem("token");
    },
  },

  extraReducers: (builder) => {
    builder

      // LOGIN PENDING
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      // LOGIN SUCCESS
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;

        state.user = action.payload.user;
        state.token = action.payload.token;

        localStorage.setItem("user", JSON.stringify(action.payload.user));

        localStorage.setItem("token", action.payload.token);
      })

      // LOGIN FAILED
      .addCase(loginUser.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      })

      // REGISTER PENDING
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      // REGISTER SUCCESS
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false;
      })

      // REGISTER FAILED
      .addCase(registerUser.rejected, (state, action: any) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { logout } = authSlice.actions;

export default authSlice.reducer;
