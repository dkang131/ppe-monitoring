FROM nvidia/cuda:12.6.2-runtime-ubuntu22.04

WORKDIR /app

# Install Python 3.11 and pip
RUN apt-get update && apt-get install -y \
    python3.11 \
    python3.11-distutils \
    python3-pip \
    libgl1-mesa-glx \
    libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*

# Use Python 3.11 as default
RUN update-alternatives --install /usr/bin/python python /usr/bin/python3.11 1 && \
    update-alternatives --install /usr/bin/pip pip /usr/bin/pip3 1

# Copy and install Python dependencies
COPY requirements.txt .

RUN pip3 install --no-cache-dir torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu126 

# Install all together (including PyTorch from cu126)
RUN python -m pip install --no-cache-dir -r requirements.txt

# Copy app code
COPY . .

EXPOSE 4879

CMD ["python", "main.py"]