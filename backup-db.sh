#!/bin/bash

###############################################################################
# Database Backup Script for QR Management System
# Run this script to backup your MySQL database
###############################################################################

# Configuration - EDIT THESE
DB_NAME="qr_management"
DB_USER="qr_user"
DB_PASSWORD="CHANGE_THIS_PASSWORD"
BACKUP_DIR="/var/backups/qr-system"
RETENTION_DAYS=7  # Keep backups for 7 days

# Create backup directory if it doesn't exist
mkdir -p $BACKUP_DIR

# Generate filename with timestamp
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/qr_backup_$TIMESTAMP.sql"

# Create backup
mysqldump -u $DB_USER -p$DB_PASSWORD $DB_NAME > $BACKUP_FILE

# Compress backup
gzip $BACKUP_FILE

echo "Backup created: ${BACKUP_FILE}.gz"

# Remove old backups (older than RETENTION_DAYS)
find $BACKUP_DIR -name "qr_backup_*.sql.gz" -mtime +$RETENTION_DAYS -delete

echo "Old backups cleaned up (keeping last $RETENTION_DAYS days)"

# To restore a backup, use:
# gunzip -c /var/backups/qr-system/qr_backup_YYYYMMDD_HHMMSS.sql.gz | mysql -u qr_user -p qr_management
