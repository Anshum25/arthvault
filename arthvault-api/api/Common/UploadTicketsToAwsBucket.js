const fs = require("fs");
const { S3Client } = require("@aws-sdk/client-s3");
const { PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");

const dotenv = require("dotenv");
const path = require("path");

dotenv.config({
  path: path.join(__dirname, "../../.env"),
});

const AWS_ACCESS_KEY = process.env.AWS_ACCESS_KEY;
const AWS_SECRET_KEY = process.env.AWS_SECRET_KEY;
const AWS_BUCKET_NAME = process.env.AWS_BUCKET_NAME;
const AWS_BUCKET_FILE_PATH_TICKETS = process.env.AWS_BUCKET_FILE_PATH_TICKETS;

const s3_client = new S3Client({
  credentials: {
    accessKeyId: AWS_ACCESS_KEY,
    secretAccessKey: AWS_SECRET_KEY,
  },
  region: process.env.AWS_REGION,
});

// New function specifically for ticket files
async function UploadTicketToAwsBucket(fileName) {
  try {
    // Try multiple possible file paths for ticket files
    let fileContent;
    const possiblePaths = [
      path.join(__dirname, `../../Uploads/${fileName}`),
      path.join(__dirname, `../../api/uploads/${fileName}`),
      path.join(process.cwd(), `api/uploads/${fileName}`)
    ];
    
    for (const filePath of possiblePaths) {
      try {
        if (fs.existsSync(filePath)) {
          fileContent = fs.readFileSync(filePath);
          console.log(`📁 Found ticket file at: ${filePath}`);
          break;
        }
      } catch (err) {
        continue;
      }
    }
    
    if (!fileContent) {
      throw new Error(`Ticket file not found: ${fileName}`);
    }

    const mimeTypes = {
      '.pdf': 'application/pdf',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png'
    };
    
    const fileExtension = fileName.substring(fileName.lastIndexOf('.'));
    const contentType = mimeTypes[fileExtension.toLowerCase()] || 'application/octet-stream';
    
    // Use tickets folder path
    const s3FolderPath = AWS_BUCKET_FILE_PATH_TICKETS || 'tickets';
    
    const command = new PutObjectCommand({
      Bucket: AWS_BUCKET_NAME,
      Key: `${s3FolderPath}/${fileName}`,
      Body: fileContent,
      ACL: "public-read",
      ContentType: contentType,
    });

    await s3_client.send(command);
    const s3Url = `https://${AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${s3FolderPath}/${fileName}`;
    return s3Url;

  } catch (error) {
    console.error('Ticket S3 upload error:', error);
    return false;
  }
}

// Download TXT file from S3 and extract ticket metadata
async function DownloadTicketFromAwsBucket(ticketId) {
  try {
    // First try TXT file (new format)
    const txtFileName = `${ticketId}.txt`;
    const txtS3Key = `${AWS_BUCKET_FILE_PATH_TICKETS}/${txtFileName}`;

    const txtCommand = new GetObjectCommand({
      Bucket: AWS_BUCKET_NAME,
      Key: txtS3Key,
    });

    const txtResponse = await s3_client.send(txtCommand);
    const txtContent = await txtResponse.Body.transformToString();
    const lines = txtContent.trim().split('\n');
    
    // Find the ticket metadata (first line with type: 'ticket')
    for (const line of lines) {
      try {
        const parsed = JSON.parse(line);
        if (parsed.type === 'ticket') {
          return parsed; // Return ticket metadata
        }
      } catch (parseError) {
        continue;
      }
    }
    
    return null; // No ticket metadata found
    
  } catch (txtError) {
    // Fallback: try JSON file (legacy format)
    try {
      const jsonFileName = `${ticketId}.json`;
      const jsonS3Key = `${AWS_BUCKET_FILE_PATH_TICKETS}/${jsonFileName}`;

      const jsonCommand = new GetObjectCommand({
        Bucket: AWS_BUCKET_NAME,
        Key: jsonS3Key,
      });

      const jsonResponse = await s3_client.send(jsonCommand);
      const jsonContent = await jsonResponse.Body.transformToString();
      return JSON.parse(jsonContent);
      
    } catch (jsonError) {
      if (txtError.name === 'NoSuchKey' && jsonError.name === 'NoSuchKey') {
        console.log(`No S3 file found for ticket: ${ticketId}`);
      } else {
        console.error(`S3 download error for ${ticketId}:`, txtError.message);
      }
      return null;
    }
  }
}

async function DownloadTicketTxtFromS3(ticketId) {
  try {
    const txtFileName = `${ticketId}.txt`;
    const txtS3Key = `${AWS_BUCKET_FILE_PATH_TICKETS}/${txtFileName}`;

    const txtCommand = new GetObjectCommand({
      Bucket: AWS_BUCKET_NAME,
      Key: txtS3Key,
    });

    const txtResponse = await s3_client.send(txtCommand);
    const txtContent = await txtResponse.Body.transformToString();
    return txtContent; // Return full TXT content
    
  } catch (error) {
      console.error(`S3 TXT download error for ${ticketId}:`, error.message);
    }
    return null;
  }
 
async function AppendMessageToTicketTxt(ticketId, messageData) {
  try {
    const txtFileName = `${ticketId}.txt`;
    const txtS3Key = `${AWS_BUCKET_FILE_PATH_TICKETS}/${txtFileName}`;

    // First, try to get existing content
    let existingContent = '';
    try {
      const getCommand = new GetObjectCommand({
        Bucket: AWS_BUCKET_NAME,
        Key: txtS3Key,
      });
      const response = await s3_client.send(getCommand);
      existingContent = await response.Body.transformToString();
    } catch (error) {
      // File doesn't exist yet, that's okay
      console.log(`No existing TXT file for ticket ${ticketId}, creating new one`);
    }

    // Append new message as JSON line
    const newContent = existingContent + JSON.stringify(messageData) + '\n';

    // Upload updated content
    const putCommand = new PutObjectCommand({
      Bucket: AWS_BUCKET_NAME,
      Key: txtS3Key,
      Body: newContent,
      ACL: "public-read",
      ContentType: 'text/plain',
    });

    await s3_client.send(putCommand);
    console.log(`Message appended to ticket ${ticketId} TXT file`);
    return true;

  } catch (error) {
    console.error(`Error appending message to ticket ${ticketId}:`, error);
    throw error;
  }
}

module.exports = { 
  UploadTicketToAwsBucket, 
  DownloadTicketFromAwsBucket, 
  DownloadTicketTxtFromS3, 
  AppendMessageToTicketTxt 
};
