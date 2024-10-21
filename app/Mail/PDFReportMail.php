<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class PDFReportMail extends Mailable
{
    use Queueable, SerializesModels;

    // Public properties to hold the data and PDF file content
    public $data;
    public $pdf;

    /**
     * Create a new message instance.
     *
     * @param array $data
     * @param string $pdf
     */
    public function __construct(array $data, string $pdf)
    {
        $this->data = $data; // Email content data
        $this->pdf = $pdf;   // PDF content as a string
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        return $this->view('emails.pdf_report')
                    ->subject('Report')
                    ->attachData($this->pdf, 'dashboard-summary.pdf', [
                        'mime' => 'application/pdf',
                    ]);
    }
}
