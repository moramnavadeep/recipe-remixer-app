This directory is for the web-compatible TensorFlow.js model files.

After training your model in Python and saving it as an `.h5` file (e.g., `spoil_detection_model.h5`), you must convert it to the TensorFlow.js format.

1. Install the converter:
pip install tensorflowjs

2. Run the converter from the root of your project:
tensorflowjs_converter --input_format keras /path/to/your/spoil_detection_model.h5 ./public/model_web

This command will generate the `model.json` and `group1-shard*.bin` files in this directory. The application is already configured to load the model from here.
