#!/bin/bash

###############################################################################
# Database Restore Script for QR Management System
# Usage: ./restore-db.sh /path/to/backup.sql.gz
###############################################################################

# Configuration - EDIT THESE
DB_NAME="qr_management"
DB_USER="qr_user"
DB_PASSWORD="CHANGE_THIS_PASSWORD"

if [ -z "$1" ]; then
    echo "Usage: ./restore-db.sh /path/to/backup.sql.gz"
    echo ""
    echo "Available backups:"
    ls -lh /var/backups/qr-system/qr_backup_*.sql.gz 2>/dev/null || echo "No backups found"
    exit 1
fi

BACKUP_FILE=$1

if [ ! -f "$BACKUP_FILE" ]; then
    echo "Error: Backup file not found: $BACKUP_FILE"
    exit 1
fi

echo "WARNING: This will replace all data in database: $DB_NAME"
read -p "Are you sure you want to continue? (yes/no): " -r

if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
    echo "Restore cancelled"
    exit 1
fi

echo "Restoring database from: $BACKUP_FILE"

# If file is compressed, decompress and restore
if [[ $BACKUP_FILE == *.gz ]]; then
    gunzip -c $BACKUP_FILE | mysql -u $DB_USER -p$DB_PASSWORD $DB_NAME
else
    mysql -u $DB_USER -p$DB_PASSWORD $DB_NAME < $BACKUP_FILE
fi

echo "Database restored successfully!"
