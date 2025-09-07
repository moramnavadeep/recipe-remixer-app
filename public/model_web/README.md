# Spoilage Detection Model

This directory is intended to hold the web-friendly TensorFlow.js model files for spoilage detection.

## How to Generate These Files

1.  **Train Your Model**: Train your CNN model in Python using TensorFlow/Keras and save it as a `.h5` or `.keras` file. For this app, the model should be trained on 128x128 pixel images.

2.  **Install TensorFlow.js Converter**:
    ```bash
    pip install tensorflowjs
    ```

3.  **Run the Converter**: Navigate to the directory containing your saved model file and run the following command. Replace `spoil_detection_model.h5` with your model's filename.

    ```bash
    tensorflowjs_converter --input_format keras spoil_detection_model.h5 ./model_web
    ```

4.  **Copy Files**: This command will create a `model_web` directory containing `model.json` and several `group1-shard...` binary files. Copy all of these generated files into *this* directory (`public/model_web`).

The application is already configured to load the model from this location.
