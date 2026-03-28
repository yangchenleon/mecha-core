import os
from minio import Minio
from minio.error import S3Error
from datetime import timedelta
import io

import json

class MinioClient:
    def __init__(self):
        self.endpoint = os.getenv("MINIO_ENDPOINT", "minio:9000")
        self.public_endpoint = os.getenv("MINIO_PUBLIC_ENDPOINT", "localhost:9000")
        self.access_key = os.getenv("MINIO_ACCESS_KEY", "minioadmin")
        self.secret_key = os.getenv("MINIO_SECRET_KEY", "minioadmin")
        self.bucket_name = os.getenv("MINIO_BUCKET_ASSETS", "assets")
        self.secure = False  # Set to True if using HTTPS in production

        self.client = Minio(
            self.endpoint,
            access_key=self.access_key,
            secret_key=self.secret_key,
            secure=self.secure
        )
        self._ensure_bucket_exists()

    def _ensure_bucket_exists(self):
        try:
            if not self.client.bucket_exists(self.bucket_name):
                self.client.make_bucket(self.bucket_name)
                print(f"Created bucket: {self.bucket_name}")
            
            # Set public read policy
            policy = {
                "Version": "2012-10-17",
                "Statement": [
                    {
                        "Effect": "Allow",
                        "Principal": {"AWS": ["*"]},
                        "Action": ["s3:GetObject"],
                        "Resource": [f"arn:aws:s3:::{self.bucket_name}/*"]
                    }
                ]
            }
            self.client.set_bucket_policy(self.bucket_name, json.dumps(policy))
            print(f"Set public read policy for bucket: {self.bucket_name}")
            
        except S3Error as e:
            print(f"Error checking/creating bucket: {e}")

    def upload_file(self, file_data, file_name, content_type, length):
        """
        Uploads a file to MinIO.
        file_data: file-like object
        length: size of the file
        """
        try:
            self.client.put_object(
                self.bucket_name,
                file_name,
                file_data,
                length=length,
                content_type=content_type
            )
            return self.get_public_url(file_name)
        except S3Error as e:
            print(f"Error uploading file: {e}")
            raise e

    def get_public_url(self, file_name):
        """
        Returns a permanent public URL for the file.
        Assumes the bucket has public read policy.
        """
        protocol = "https" if self.secure else "http"
        return f"{protocol}://{self.public_endpoint}/{self.bucket_name}/{file_name}"

    def get_file_url(self, file_name):
        # Generate a presigned URL for GET request valid for 1 hour
        url = self.client.presigned_get_object(self.bucket_name, file_name, expires=timedelta(hours=1))
        # Replace internal endpoint with public endpoint for client access
        if self.endpoint != self.public_endpoint and self.endpoint in url:
            url = url.replace(self.endpoint, self.public_endpoint)
        return url

    def delete_file(self, file_name):
        try:
            self.client.remove_object(self.bucket_name, file_name)
        except S3Error as e:
            print(f"Error deleting file: {e}")
            raise e

    def list_files(self, prefix: str = "", recursive: bool = False):
        try:
            objects = self.client.list_objects(self.bucket_name, prefix=prefix, recursive=recursive)
            return [
                {
                    "name": obj.object_name, 
                    "size": obj.size if not obj.is_dir else 0,
                    "is_dir": obj.is_dir
                } 
                for obj in objects
            ]
        except S3Error as e:
            print(f"Error listing files: {e}")
            raise e

minio_client = MinioClient()
